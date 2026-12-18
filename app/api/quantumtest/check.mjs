import { isIPv4 } from "node:net";
import { connect, createSecureContext } from "node:tls";

export const group = "X25519MLKEM768";

export function domain(input) {
  if (!input || input.length > 512 || /[\s@\\]/.test(input)) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(input) ? input : "https://" + input);
    const host = url.hostname;
    if (url.port || host.length > 253 || !/\.[a-z][a-z0-9-]+$/.test(host)) return "";
    return host.split(".").every(s => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s)) ? host : "";
  } catch { return ""; }
}

// Pin the validated IPv4 address. Never follow redirects or send HTTP data.
export function publicAddress(ip) {
  if (!isIPv4(ip)) return false;
  const [a,b,c] = ip.split(".").map(Number);
  return a > 0 && a < 224 && a !== 10 && a !== 127 &&
    !(a === 100 && b >= 64 && b <= 127) &&
    !(a === 169 && b === 254) && !(a === 172 && b >= 16 && b <= 31) &&
    !(a === 192 && (b === 0 || b === 168 || (b === 88 && c === 99))) &&
    !(a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) &&
    !(a === 203 && b === 0 && c === 113) && ip !== "168.63.129.16";
}

export function handshake(ip, servername, hybrid, ca, port = 443) {
  // Constrain the only offered group so a classical fallback cannot pass.
  const secureContext = createSecureContext({
    ca, minVersion: "TLSv1.3", maxVersion: "TLSv1.3",
    ecdhCurve: hybrid ? group : "X25519:prime256v1"
  });
  return new Promise(resolve => {
    const socket = connect({host:ip, port, servername, secureContext, rejectUnauthorized:true,
      ALPNProtocols:["h2","http/1.1"]});
    const timer = setTimeout(() => finish(false), 3500);
    function finish(ok) {
      clearTimeout(timer);
      socket.destroy();
      resolve(ok);
    }
    socket.once("secureConnect", () => finish(socket.authorized && socket.getProtocol() === "TLSv1.3"));
    socket.once("error", () => finish(false));
    socket.once("close", () => finish(false));
  });
}
