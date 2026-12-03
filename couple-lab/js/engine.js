/* 공통 유틸 — 인코딩·통계 */
(function (root, factory) {
  var api = factory();
  root.CL = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function b64urlEncode(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function b64urlDecode(s) {
    s = String(s).replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  // v1.<base64url(name)>.<answers as digits>
  function encodeProfile(name, answers) {
    return "1." + b64urlEncode(name) + "." + answers.join("");
  }

  function decodeProfile(payload, qcount) {
    if (!payload || typeof payload !== "string") return null;
    var parts = payload.split(".");
    if (parts.length !== 3 || parts[0] !== "1") return null;
    var answers = parts[2].split("").map(function (c) { return parseInt(c, 10); });
    if (answers.length !== qcount) return null;
    for (var i = 0; i < answers.length; i++) {
      if (!(answers[i] >= 0 && answers[i] <= 3)) return null;
    }
    var name = "";
    try { name = b64urlDecode(parts[1]).trim(); } catch (e) { return null; }
    if (!name || name.length > 20) return null;
    return { name: name, answers: answers };
  }

  function mean(arr) {
    if (!arr.length) return 0;
    var s = 0;
    for (var i = 0; i < arr.length; i++) s += arr[i];
    return s / arr.length;
  }

  function round(n) { return Math.round(n); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function sanitizeName(s) {
    return String(s || "").replace(/[\u0000-\u001f<>{}]/g, "").trim().slice(0, 12);
  }

  return {
    b64urlEncode: b64urlEncode,
    b64urlDecode: b64urlDecode,
    encodeProfile: encodeProfile,
    decodeProfile: decodeProfile,
    mean: mean,
    round: round,
    clamp: clamp,
    sanitizeName: sanitizeName
  };
});
