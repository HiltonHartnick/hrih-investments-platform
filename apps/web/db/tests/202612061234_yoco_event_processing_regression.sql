-- HRIH Consulting Yoco event regression checks.
-- Run only on a disposable Neon child branch after the migration has been applied.
-- The transaction is rolled back so no test rows remain.

BEGIN;

DO $test$
DECLARE
  v_order_id uuid := '00000000-0000-4000-8000-000000000601';
  v_result jsonb;
  v_status text;
  v_event_count integer;
BEGIN
  DELETE FROM hrih_consulting.yoco_events
   WHERE event_id IN (
     'test-yoco-success-601', 'test-yoco-refund-601',
     'test-yoco-unknown-601', 'test-yoco-failed-601'
   );
  DELETE FROM hrih_consulting.orders WHERE id = v_order_id;

  INSERT INTO hrih_consulting.orders
    (id, product_id, product_title, amount_cents, currency, customer_email,
     status, download_token_hash, yoco_checkout_id)
  VALUES
    (v_order_id, 'test-product', 'Regression fixture', 100, 'ZAR',
     'regression@example.invalid', 'pending', repeat('a', 64), 'checkout-test-601');

  -- Unknown checkout must not be recorded.
  v_result := hrih_consulting.apply_yoco_event(
    'test-yoco-unknown-601', 'checkout-not-found', 'payment.succeeded', '{}'::jsonb
  );
  IF COALESCE((v_result->>'ignored')::boolean, false) IS NOT TRUE THEN
    RAISE EXCEPTION 'Unknown checkout was not ignored: %', v_result;
  END IF;

  SELECT count(*) INTO v_event_count FROM hrih_consulting.yoco_events
   WHERE event_id = 'test-yoco-unknown-601';
  IF v_event_count <> 0 THEN RAISE EXCEPTION 'Unknown checkout event was persisted'; END IF;

  -- First verified success changes pending -> paid.
  v_result := hrih_consulting.apply_yoco_event(
    'test-yoco-success-601', 'checkout-test-601', 'payment.succeeded', '{"test":true}'::jsonb
  );
  SELECT status INTO v_status FROM hrih_consulting.orders WHERE id = v_order_id;
  IF v_status <> 'paid' THEN RAISE EXCEPTION 'Payment success did not mark order paid: %', v_status; END IF;

  -- Re-delivery is idempotent; reusing the same event ID for another event is rejected.
  v_result := hrih_consulting.apply_yoco_event(
    'test-yoco-success-601', 'checkout-test-601', 'payment.succeeded', '{"test":true}'::jsonb
  );
  IF COALESCE((v_result->>'duplicate')::boolean, false) IS NOT TRUE THEN
    RAISE EXCEPTION 'Duplicate event was not recognized: %', v_result;
  END IF;
  v_result := hrih_consulting.apply_yoco_event(
    'test-yoco-success-601', 'checkout-test-601', 'refund.succeeded', '{"test":true}'::jsonb
  );
  IF COALESCE((v_result->>'event_id_conflict')::boolean, false) IS NOT TRUE THEN
    RAISE EXCEPTION 'Conflicting event ID reuse was not rejected: %', v_result;
  END IF;

  -- A refund is recorded for audit but must not revoke access until separately verified.
  v_result := hrih_consulting.apply_yoco_event(
    'test-yoco-refund-601', 'checkout-test-601', 'refund.succeeded', '{"test":true}'::jsonb
  );
  SELECT status INTO v_status FROM hrih_consulting.orders WHERE id = v_order_id;
  IF v_status <> 'paid' THEN RAISE EXCEPTION 'Unverified refund changed paid order state: %', v_status; END IF;
  IF COALESCE((v_result->>'requires_provider_verification')::boolean, false) IS NOT TRUE THEN
    RAISE EXCEPTION 'Refund event was not marked for provider verification: %', v_result;
  END IF;

  -- A failure event must not downgrade a paid order.
  v_result := hrih_consulting.apply_yoco_event(
    'test-yoco-failed-601', 'checkout-test-601', 'payment.failed', '{"test":true}'::jsonb
  );
  SELECT status INTO v_status FROM hrih_consulting.orders WHERE id = v_order_id;
  IF v_status <> 'paid' THEN RAISE EXCEPTION 'Failure event downgraded paid order: %', v_status; END IF;

  SELECT count(*) INTO v_event_count FROM hrih_consulting.yoco_events
   WHERE event_id IN (
     'test-yoco-success-601', 'test-yoco-refund-601', 'test-yoco-failed-601'
   );
  IF v_event_count <> 3 THEN RAISE EXCEPTION 'Expected three distinct audit events, got %', v_event_count; END IF;
END;
$test$;

ROLLBACK;
