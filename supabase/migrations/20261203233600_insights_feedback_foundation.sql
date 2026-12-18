BEGIN;
CREATE SCHEMA insights_feedback;
REVOKE ALL ON SCHEMA insights_feedback FROM PUBLIC, anon, authenticated;
CREATE TABLE insights_feedback.verified_accounts(
 account_id text PRIMARY KEY, valid_until timestamptz
);
CREATE TABLE insights_feedback.comments(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), article_slug text NOT NULL,
 author_id text NOT NULL, body text NOT NULL,
 hide_author boolean NOT NULL DEFAULT true,
 state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','published','hidden')),
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(length(body) BETWEEN 1 AND 2500)
);
CREATE TABLE insights_feedback.likes(
 comment_id uuid NOT NULL REFERENCES insights_feedback.comments(id) ON DELETE CASCADE,
 actor_id text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(comment_id,actor_id)
);
CREATE TABLE insights_feedback.reward_outbox(
 comment_id uuid PRIMARY KEY REFERENCES insights_feedback.comments(id) ON DELETE RESTRICT,
 author_id text NOT NULL, qualifying_at timestamptz NOT NULL DEFAULT now(),
 delivered_at timestamptz
);
-- Only the identity verification backend can populate verified_accounts. Only the
-- trusted Studio API may provide an account ID, taken from its server-side session.
CREATE FUNCTION public.insights_create_comment(p_article text,p_account text,p_body text,p_hide_name boolean)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
DECLARE v_id uuid;
BEGIN
 IF p_article IS NULL OR p_article !~ '^[a-z0-9][a-z0-9-]{0,159}$' THEN RAISE EXCEPTION 'invalid article'; END IF;
 IF NOT EXISTS(SELECT 1 FROM insights_feedback.verified_accounts
   WHERE account_id=p_account AND (valid_until IS NULL OR valid_until>statement_timestamp()))
   THEN RAISE EXCEPTION 'identity verification required'; END IF;
 INSERT INTO insights_feedback.comments(article_slug,author_id,body,hide_author)
 VALUES(p_article,p_account,btrim(p_body),coalesce(p_hide_name,true)) RETURNING id INTO v_id;
 RETURN v_id;
END
$fn$;
CREATE FUNCTION public.insights_add_comment_like(p_comment uuid,p_actor text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
DECLARE v_author text; v_state text;
BEGIN
 IF p_actor IS NULL OR length(btrim(p_actor)) NOT BETWEEN 1 AND 128 THEN RAISE EXCEPTION 'sign-in required'; END IF;
 SELECT author_id,state INTO v_author,v_state FROM insights_feedback.comments WHERE id=p_comment FOR UPDATE;
 IF NOT FOUND OR v_state <> 'published' THEN RAISE EXCEPTION 'unavailable'; END IF;
 IF v_author=p_actor THEN RAISE EXCEPTION 'own comment'; END IF;
 INSERT INTO insights_feedback.likes(comment_id,actor_id) VALUES(p_comment,p_actor) ON CONFLICT DO NOTHING;
 IF NOT FOUND THEN RETURN false; END IF;
 IF (SELECT count(*) FROM insights_feedback.likes WHERE comment_id=p_comment)>=5 THEN
  INSERT INTO insights_feedback.reward_outbox(comment_id,author_id) VALUES(p_comment,v_author) ON CONFLICT DO NOTHING;
 END IF;
 RETURN true;
END
$fn$;
REVOKE ALL ON FUNCTION public.insights_create_comment(text,text,text,boolean) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.insights_add_comment_like(uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.insights_create_comment(text,text,text,boolean) TO service_role;
GRANT EXECUTE ON FUNCTION public.insights_add_comment_like(uuid,text) TO service_role;
COMMIT;
