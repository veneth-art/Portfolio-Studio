interface Env {
  DB: D1Database;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405);
    }

    try {
      const data = await request.json<any>();

      if (data.website) {
        return json({ success: true });
      }

      const { name, email, phone, project, budget, message, location } = data;

      if (!name || !email || !message) {
        return json({ error: 'Name, email, and message are required' }, 400);
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return json({ error: 'Invalid email address' }, 400);
      }

      const result = await env.DB.prepare(`
        INSERT INTO contacts (name, email, phone, project_type, budget, message, location)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
        name,
        email,
        phone || null,
        project || null,
        budget || null,
        message,
        location || null
      ).run();

      return json({
        success: true,
        message: 'Contact form submitted successfully',
        id: result.meta?.last_row_id,
      });
    } catch (error) {
      console.error('Contact API error:', error);
      return json({ error: 'Internal server error' }, 500);
    }
  },
};
