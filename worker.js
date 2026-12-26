// Cloudflare Worker: abre un enlace corto de Google Maps y devuelve el enlace completo
const ORIGEN = 'https://pytngdfv1-ai.github.io';

export default {
  async fetch(request) {
    const headers = { 'Access-Control-Allow-Origin': ORIGEN };
    const responder = (datos, status = 200) => Response.json(datos, { status, headers });
    try {
      let url = new URL(new URL(request.url).searchParams.get('url'));
      const corto = url.hostname === 'maps.app.goo.gl' || (url.hostname === 'goo.gl' && url.pathname.startsWith('/maps/'));
      if (url.protocol !== 'https:' || !corto) return responder({ error: 'Enlace no permitido' }, 400);

      for (let i = 0; i < 5; i++) {
        const res = await fetch(url, { redirect: 'manual' });
        const destino = res.headers.get('location');
        if (!destino) break;
        url = new URL(destino, url);
        // Página de consentimiento: el destino real viene en "continue"
        if (url.hostname === 'consent.google.com' && url.searchParams.get('continue')) {
          url = new URL(url.searchParams.get('continue'));
        }
        if (!/^((www|maps|consent)\.)?google\.(com|[a-z]{2}|com\.[a-z]{2})$|^(maps\.app\.)?goo\.gl$/.test(url.hostname)) {
          return responder({ error: 'Destino no permitido' }, 400);
        }
      }
      return responder({ url: url.href });
    } catch (e) {
      return responder({ error: 'No se pudo abrir el enlace' }, 400);
    }
  }
};
