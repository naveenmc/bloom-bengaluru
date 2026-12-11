export async function requestJson(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {...options, signal: options.signal ?? AbortSignal.timeout(20000)});
  } catch {
    throw new Error('The game server is waking up or unavailable. Please wait a moment and try again.');
  }
  const body = await response.text();
  let data;
  try { data = body ? JSON.parse(body) : null; } catch { data = null; }
  if (!response.ok) throw new Error(data?.error || `The game server could not complete this request (${response.status}). Please try again.`);
  if (!data || typeof data !== 'object') throw new Error('The game server returned an incomplete response. Please wait a moment and try again.');
  return data;
}
export function validRegistration(data) {
  return typeof data?.token === 'string' && data.token.length > 0 && typeof data.profile?.name === 'string' && Array.isArray(data.profile.collected) && Number.isFinite(data.profile.seeds);
}
