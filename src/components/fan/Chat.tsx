import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useMutation } from '@tanstack/react-query';
import { MessageSquare, Send, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth-context';
import { useChat, useTeams } from '../../lib/queries';
import { formatTime } from '../../lib/format';
import { Panel, QueryState } from '../ui/Panel';
import { Crest } from '../ui/Crest';

export function Chat() {
  const { session } = useAuth();
  const { data: messages = [], isPending, error, refetch } = useChat();
  const { data: teams = [] } = useTeams();
  const [text, setText] = useState('');

  const send = useMutation({
    mutationFn: async (body: string) => {
      const { error } = await supabase.from('chat_messages').insert({ body });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      setText('');
      refetch();
    },
  });

  const remove = useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from('chat_messages').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => refetch(),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim()) send.mutate(text.trim());
  };

  return (
    <Panel icon={MessageSquare} title="Fan chat" className="h-full">
      <div className="space-y-3 overflow-y-auto max-h-[420px] pr-2 flex-1">
        <QueryState isPending={isPending} error={error} isEmpty={messages.length === 0} empty="No messages yet. Say hello!">
          {messages.map((msg) => {
            const team = teams.find((t) => t.id === msg.profile.favorite_team_id);
            return (
              <div key={msg.id} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-1">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="flex items-center gap-2">
                    {team && <Crest team={team} size={14} />}
                    <span className="font-bold text-white">{msg.profile.username}</span>
                  </span>
                  <span className="flex items-center gap-2 text-[10px] text-slate-500">
                    {formatTime(msg.created_at)}
                    {msg.user_id === session?.user.id && (
                      <button title="Delete message" onClick={() => remove.mutate(msg.id)} className="hover:text-red-400">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed break-words">{msg.body}</p>
              </div>
            );
          })}
        </QueryState>
      </div>

      {session ? (
        <form onSubmit={onSubmit} className="flex items-center gap-2 pt-3 mt-3 border-t border-slate-800">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={500}
            placeholder="Share your view…"
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={send.isPending || !text.trim()}
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1 shrink-0 font-heading"
          >
            SEND <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      ) : (
        <p className="pt-3 mt-3 border-t border-slate-800 text-xs text-slate-400 text-center">
          <Link to="/login" className="text-emerald-300 underline">Sign in</Link> to join the chat.
        </p>
      )}
      {send.error && <p className="text-xs text-red-300 mt-2">{send.error.message}</p>}
    </Panel>
  );
}
