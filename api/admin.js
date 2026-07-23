'use strict';

const crypto = require('crypto');
const { getSupabase } = require('./_supabase');

const ID_RE = /^[A-Za-z0-9_-]{3,64}$/;
const COLOR_RE = /^#[0-9A-Fa-f]{6}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function safeEqual(a, b) {
  const aa = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  if (aa.length !== bb.length) return false;
  return crypto.timingSafeEqual(aa, bb);
}

function authorized(req) {
  const supplied = req.headers['x-admin-secret'];
  return safeEqual(supplied, process.env.ADMIN_SECRET);
}

function mapRow(row) {
  return {
    widgetId: row.widget_id,
    title: row.title,
    targetDate: row.target_date,
    color: row.color,
    darkMode: Boolean(row.dark_mode),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') return res.status(405).json({ error: 'POST 요청만 지원합니다.' });
  if (!process.env.ADMIN_SECRET) return res.status(500).json({ error: 'ADMIN_SECRET 환경변수가 없습니다.', code: 'MISSING_ADMIN_SECRET' });
  if (!authorized(req)) return res.status(401).json({ error: '관리자 비밀번호가 올바르지 않습니다.', code: 'UNAUTHORIZED' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { return res.status(400).json({ error: 'JSON 형식이 올바르지 않습니다.' }); }
  }
  body = body || {};
  const action = String(body.action || '').trim();

  try {
    const supabase = getSupabase();

    if (action === 'login') return res.status(200).json({ ok: true });

    if (action === 'list') {
      const { data, error } = await supabase
        .from('dday_widgets_v2')
        .select('widget_id,title,target_date,color,dark_mode,created_at,updated_at')
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json({ widgets: (data || []).map(mapRow) });
    }

    if (action === 'upsert') {
      const widgetId = String(body.widgetId || '').trim();
      const title = String(body.title || '').trim().slice(0, 80);
      const targetDate = String(body.targetDate || '').trim();
      const color = String(body.color || '#FFFFFF').trim();
      const darkMode = Boolean(body.darkMode);

      if (!ID_RE.test(widgetId)) return res.status(400).json({ error: 'ID는 영문, 숫자, -, _ 조합 3~64자여야 합니다.' });
      if (!title) return res.status(400).json({ error: '일정 이름을 입력하세요.' });
      if (!DATE_RE.test(targetDate)) return res.status(400).json({ error: '목표 날짜 형식이 올바르지 않습니다.' });
      if (!COLOR_RE.test(color)) return res.status(400).json({ error: '색상 형식이 올바르지 않습니다.' });

      const row = { widget_id: widgetId, title, target_date: targetDate, color, dark_mode: darkMode };
      const { data, error } = await supabase
        .from('dday_widgets_v2')
        .upsert(row, { onConflict: 'widget_id' })
        .select('widget_id,title,target_date,color,dark_mode,created_at,updated_at')
        .single();
      if (error) throw error;
      return res.status(200).json({ widget: mapRow(data) });
    }

    if (action === 'delete') {
      const widgetId = String(body.widgetId || '').trim();
      if (!ID_RE.test(widgetId)) return res.status(400).json({ error: '삭제할 위젯 ID가 올바르지 않습니다.' });
      const { error } = await supabase.from('dday_widgets_v2').delete().eq('widget_id', widgetId);
      if (error) throw error;
      return res.status(200).json({ ok: true, widgetId });
    }

    return res.status(400).json({ error: '지원하지 않는 작업입니다.' });
  } catch (error) {
    console.error('admin action failed', error);
    return res.status(502).json({
      error: '데이터베이스 작업에 실패했습니다.',
      code: error.code || 'DB_ACTION_FAILED',
      detail: error.message
    });
  }
};
