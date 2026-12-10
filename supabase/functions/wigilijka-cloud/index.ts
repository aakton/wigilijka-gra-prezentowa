import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const BUCKET = 'wigilijka-media';
const CONFIG_PATH = 'config.json';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const admin = createClient(supabaseUrl, serviceKey);

  try {
    if (req.method === 'GET') {
      const { data, error } = await admin.storage.from(BUCKET).download(CONFIG_PATH);
      if (error || !data) {
        return jsonResponse({ exists: false, config: null }, 200);
      }
      const text = await data.text();
      const parsed = JSON.parse(text);
      return jsonResponse({ exists: true, config: parsed }, 200);
    }

    if (req.method === 'POST') {
      const contentType = req.headers.get('content-type') || '';

      // Multipart MP3/audio file upload
      if (contentType.includes('multipart/form-data')) {
        const form = await req.formData();
        const file = form.get('file');
        if (!(file instanceof File)) {
          return jsonResponse({ error: 'Missing audio file' }, 400);
        }

        if (file.size > 25 * 1024 * 1024) {
          return jsonResponse({ error: 'Plik jest za duży (maks. 25 MB)' }, 400);
        }

        const safeName = file.name
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-zA-Z0-9._-]/g, '_');
        const path = `tracks/${Date.now()}-${safeName}`;
        const bytes = await file.arrayBuffer();

        const { error: uploadErr } = await admin.storage.from(BUCKET).upload(path, bytes, {
          contentType: file.type || 'audio/mpeg',
          upsert: false,
        });

        if (uploadErr) {
          return jsonResponse({ error: uploadErr.message }, 500);
        }

        const { data: pub } = admin.storage.from(BUCKET).getPublicUrl(path);
        return jsonResponse({
          ok: true,
          path,
          publicUrl: pub.publicUrl,
          fileName: file.name,
        });
      }

      // JSON actions
      const body = await req.json();

      if (body.action === 'save-config') {
        const payload = {
          questions: body.questions ?? null,
          tracks: body.tracks ?? null,
          slideOverrides: body.slideOverrides ?? null,
          earlyWinnerLimit: body.earlyWinnerLimit ?? 5,
          updatedAt: new Date().toISOString(),
        };

        const blob = new Blob([JSON.stringify(payload, null, 2)], {
          type: 'application/json',
        });

        const { error: saveErr } = await admin.storage.from(BUCKET).upload(CONFIG_PATH, blob, {
          contentType: 'application/json',
          upsert: true,
        });

        if (saveErr) {
          return jsonResponse({ error: saveErr.message }, 500);
        }

        return jsonResponse({ ok: true, config: payload });
      }

      if (body.action === 'delete-file' && typeof body.path === 'string') {
        if (!body.path.startsWith('tracks/')) {
          return jsonResponse({ error: 'Invalid path' }, 400);
        }
        const { error: delErr } = await admin.storage.from(BUCKET).remove([body.path]);
        if (delErr) {
          return jsonResponse({ error: delErr.message }, 500);
        }
        return jsonResponse({ ok: true });
      }

      return jsonResponse({ error: 'Unknown action' }, 400);
    }

    return jsonResponse({ error: 'Method not allowed' }, 405);
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Unexpected server error' },
      500
    );
  }
});
