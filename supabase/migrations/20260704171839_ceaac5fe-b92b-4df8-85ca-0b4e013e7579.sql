
-- Focus Community Rooms
CREATE TABLE public.focus_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  leader_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  max_members INT NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.focus_room_members (
  room_id UUID NOT NULL REFERENCES public.focus_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (room_id, user_id)
);

CREATE TABLE public.focus_room_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.focus_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (room_id, user_id)
);

CREATE TABLE public.focus_room_status (
  room_id UUID NOT NULL REFERENCES public.focus_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  status TEXT NOT NULL DEFAULT 'idle',
  study_secs INT NOT NULL DEFAULT 0,
  focus_score INT NOT NULL DEFAULT 0,
  phone_secs INT NOT NULL DEFAULT 0,
  break_count INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (room_id, user_id)
);

CREATE TABLE public.focus_room_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.focus_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.focus_rooms TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.focus_room_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.focus_room_requests TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.focus_room_status TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.focus_room_messages TO authenticated;
GRANT ALL ON public.focus_rooms, public.focus_room_members, public.focus_room_requests, public.focus_room_status, public.focus_room_messages TO service_role;

-- Helper: is user a member of a room?
CREATE OR REPLACE FUNCTION public.is_focus_room_member(_room_id UUID, _user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.focus_room_members WHERE room_id = _room_id AND user_id = _user_id);
$$;

CREATE OR REPLACE FUNCTION public.is_focus_room_leader(_room_id UUID, _user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.focus_rooms WHERE id = _room_id AND leader_id = _user_id);
$$;

-- RLS
ALTER TABLE public.focus_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_room_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_room_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_room_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_room_messages ENABLE ROW LEVEL SECURITY;

-- focus_rooms
CREATE POLICY "rooms select members or by code lookup" ON public.focus_rooms
  FOR SELECT TO authenticated
  USING (leader_id = auth.uid() OR public.is_focus_room_member(id, auth.uid()));
CREATE POLICY "rooms lookup by anyone auth (for join by code)" ON public.focus_rooms
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "rooms insert as leader self" ON public.focus_rooms
  FOR INSERT TO authenticated WITH CHECK (leader_id = auth.uid());
CREATE POLICY "rooms update by leader" ON public.focus_rooms
  FOR UPDATE TO authenticated USING (leader_id = auth.uid()) WITH CHECK (true);
CREATE POLICY "rooms delete by leader" ON public.focus_rooms
  FOR DELETE TO authenticated USING (leader_id = auth.uid());

-- focus_room_members
CREATE POLICY "members select if in room" ON public.focus_room_members
  FOR SELECT TO authenticated
  USING (public.is_focus_room_member(room_id, auth.uid()) OR public.is_focus_room_leader(room_id, auth.uid()));
CREATE POLICY "members insert by leader" ON public.focus_room_members
  FOR INSERT TO authenticated
  WITH CHECK (public.is_focus_room_leader(room_id, auth.uid()) OR user_id = auth.uid());
CREATE POLICY "members delete self or by leader" ON public.focus_room_members
  FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.is_focus_room_leader(room_id, auth.uid()));

-- focus_room_requests
CREATE POLICY "requests select self or leader" ON public.focus_room_requests
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_focus_room_leader(room_id, auth.uid()));
CREATE POLICY "requests insert self" ON public.focus_room_requests
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "requests update by leader or self cancel" ON public.focus_room_requests
  FOR UPDATE TO authenticated
  USING (public.is_focus_room_leader(room_id, auth.uid()) OR user_id = auth.uid())
  WITH CHECK (true);
CREATE POLICY "requests delete by leader or self" ON public.focus_room_requests
  FOR DELETE TO authenticated
  USING (public.is_focus_room_leader(room_id, auth.uid()) OR user_id = auth.uid());

-- focus_room_status
CREATE POLICY "status select if member" ON public.focus_room_status
  FOR SELECT TO authenticated
  USING (public.is_focus_room_member(room_id, auth.uid()) OR public.is_focus_room_leader(room_id, auth.uid()));
CREATE POLICY "status upsert self member" ON public.focus_room_status
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND public.is_focus_room_member(room_id, auth.uid()));
CREATE POLICY "status update self" ON public.focus_room_status
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "status delete self or leader" ON public.focus_room_status
  FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.is_focus_room_leader(room_id, auth.uid()));

-- focus_room_messages (24h retention via policy + client-side prune)
CREATE POLICY "messages select if member (24h)" ON public.focus_room_messages
  FOR SELECT TO authenticated
  USING (
    (public.is_focus_room_member(room_id, auth.uid()) OR public.is_focus_room_leader(room_id, auth.uid()))
    AND created_at > now() - interval '24 hours'
  );
CREATE POLICY "messages insert if member self" ON public.focus_room_messages
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND (public.is_focus_room_member(room_id, auth.uid()) OR public.is_focus_room_leader(room_id, auth.uid())));
CREATE POLICY "messages delete author, leader, or expired" ON public.focus_room_messages
  FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.is_focus_room_leader(room_id, auth.uid()) OR created_at < now() - interval '24 hours');

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.focus_rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE public.focus_room_members;
ALTER PUBLICATION supabase_realtime ADD TABLE public.focus_room_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.focus_room_status;
ALTER PUBLICATION supabase_realtime ADD TABLE public.focus_room_messages;

ALTER TABLE public.focus_rooms REPLICA IDENTITY FULL;
ALTER TABLE public.focus_room_members REPLICA IDENTITY FULL;
ALTER TABLE public.focus_room_requests REPLICA IDENTITY FULL;
ALTER TABLE public.focus_room_status REPLICA IDENTITY FULL;
ALTER TABLE public.focus_room_messages REPLICA IDENTITY FULL;
