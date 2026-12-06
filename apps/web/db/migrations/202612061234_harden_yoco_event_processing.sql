-- HRIH Consulting: make Yoco event recording idempotent and fail closed on unverified state changes.
-- Apply only to an isolated Neon branch first. Do not run against production until reviewed and tested.

CREATE OR REPLACE FUNCTION hrih_consulting.apply_yoco_event(
  p_event_id text,
  p_checkout_id text,
  p_event_type text,
  p_payload jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'hrih_consulting', 'pg_temp'
AS $function$
DECLARE
  v_order_id uuid;
  v_order_status text;
  v_inserted_count integer;
  v_updated_count integer := 0;
  v_existing_checkout_id text;
  v_existing_event_type text;
BEGIN
  IF p_event_id IS NULL OR length(trim(p_event_id)) = 0
     OR p_checkout_id IS NULL OR length(trim(p_checkout_id)) = 0
     OR p_event_type IS NULL OR length(trim(p_event_type)) = 0
     OR p_payload IS NULL THEN
    RAISE EXCEPTION 'Yoco event arguments must not be empty';
  END IF;

  SELECT id, status
    INTO v_order_id, v_order_status
    FROM orders
   WHERE yoco_checkout_id = p_checkout_id
   FOR UPDATE;

  IF v_order_id IS NULL THEN
    RETURN jsonb_build_object('ok', true, 'ignored', true, 'reason', 'checkout_not_found');
  END IF;

  INSERT INTO yoco_events(event_id, checkout_id, event_type, payload)
  VALUES (p_event_id, p_checkout_id, p_event_type, p_payload)
  ON CONFLICT (event_id) DO NOTHING;

  GET DIAGNOSTICS v_inserted_count = ROW_COUNT;
  IF v_inserted_count = 0 THEN
    SELECT checkout_id, event_type
      INTO v_existing_checkout_id, v_existing_event_type
      FROM yoco_events
     WHERE event_id = p_event_id;

    IF v_existing_checkout_id IS DISTINCT FROM p_checkout_id
       OR v_existing_event_type IS DISTINCT FROM p_event_type THEN
      RETURN jsonb_build_object('ok', false, 'event_id_conflict', true);
    END IF;
    RETURN jsonb_build_object('ok', true, 'duplicate', true);
  END IF;

  -- The application changes state only for payment.succeeded after independently
  -- retrieving the checkout from Yoco and matching its ID, order, amount,
  -- currency and completed status. Other event types remain audit-only until
  -- their own provider-side verification has been implemented.
  IF p_event_type = 'payment.succeeded' THEN
    IF v_order_status = 'pending' THEN
      UPDATE orders
         SET status = 'paid',
             paid_at = COALESCE(paid_at, now()),
             updated_at = now()
       WHERE id = v_order_id
         AND yoco_checkout_id = p_checkout_id
         AND status = 'pending';
      GET DIAGNOSTICS v_updated_count = ROW_COUNT;
    ELSIF v_order_status <> 'paid' THEN
      RETURN jsonb_build_object(
        'ok', true,
        'recorded', true,
        'state_conflict', true,
        'current_status', v_order_status
      );
    END IF;
    RETURN jsonb_build_object('ok', true, 'recorded', true, 'updated', v_updated_count);
  END IF;

  IF p_event_type IN ('payment.failed', 'refund.succeeded', 'refund.failed') THEN
    RETURN jsonb_build_object(
      'ok', true,
      'recorded', true,
      'no_state_change', true,
      'requires_provider_verification', true
    );
  END IF;

  RETURN jsonb_build_object('ok', true, 'recorded', true, 'ignored', true);
END;
$function$;

REVOKE ALL ON FUNCTION hrih_consulting.apply_yoco_event(text, text, text, jsonb) FROM PUBLIC;
