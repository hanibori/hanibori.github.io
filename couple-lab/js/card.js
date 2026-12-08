/* 결과 카드 PNG 렌더러 (Canvas) */
(function (root) {
  "use strict";

  var SERIF = '"Gowun Batang","Noto Sans KR",serif';
  var SANS = '"Noto Sans KR",-apple-system,"Apple SD Gothic Neo",sans-serif';
  var URL_TXT = "hanibori.github.io/couple-lab";

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrap(ctx, text, maxW) {
    var words = String(text).split(" ");
    var lines = [], line = "";
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawWrap(ctx, text, cx, y, maxW, lineH, maxLines) {
    var lines = wrap(ctx, text, maxW);
    if (maxLines && lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].replace(/.{0,2}$/, "…");
    }
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], cx, y + i * lineH);
    }
    return y + lines.length * lineH;
  }

  function fitSize(ctx, text, maxW, start, min, weight, family) {
    var s = start;
    while (s > min) {
      ctx.font = weight + " " + s + "px " + family;
      if (ctx.measureText(text).width <= maxW) break;
      s -= 4;
    }
    return s;
  }

  function bg(ctx, w, h, stops) {
    var g = ctx.createLinearGradient(0, 0, w * 0.4, h);
    g.addColorStop(0, stops[0]);
    g.addColorStop(0.55, stops[1]);
    g.addColorStop(1, stops[2]);    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    var glow = ctx.createRadialGradient(w * 0.5, h * 0.04, 10, w * 0.5, h * 0.04, w * 0.9);
    glow.addColorStop(0, "rgba(255,157,110,0.32)");
    glow.addColorStop(1, "rgba(255,157,110,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255,255,255,0.055)";
    ctx.lineWidth = 2;
    for (var i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(w * 0.92, h * 0.12, 190 + i * 90, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function brandLine(ctx, cx, y) {
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.62)";
    ctx.font = "700 30px " + SANS;
    ctx.fillText("💗  우리 사이, 몇 %?", cx, y);
  }

  function chipsRow(ctx, chips, cx, y, maxW) {
    if (!chips || !chips.length) return y;
    ctx.font = "700 28px " + SANS;
    var gap = 14, padX = 24, hgt = 56;
    var rows = [[]], rowW = 0;
    chips.forEach(function (c) {
      var w = ctx.measureText(c).width + padX * 2;
      if (rowW + w + gap > maxW && rows[rows.length - 1].length) {
        rows.push([]);
        rowW = 0;
      }
      rows[rows.length - 1].push({ t: c, w: w });
      rowW += w + gap;
    });
    rows.forEach(function (row, ri) {
      var total = row.reduce(function (a, b) { return a + b.w; }, 0) + gap * (row.length - 1);
      var x = cx - total / 2;
      ctx.font = "700 28px " + SANS;
      row.forEach(function (c) {
        ctx.fillStyle = "rgba(255,255,255,0.13)";
        rr(ctx, x, y + ri * (hgt + 12), c.w, hgt, 28);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.lineWidth = 1.5;
        rr(ctx, x, y + ri * (hgt + 12), c.w, hgt, 28);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(c.t, x + c.w / 2, y + ri * (hgt + 12) + hgt / 2 + 1);
        ctx.textBaseline = "alphabetic";
        x += c.w + gap;
      });
    });
    return y + rows.length * (hgt + 12);
  }

  function barsBlock(ctx, bars, x, y, w, rowH) {
    rowH = rowH || 74;
    var labelW = 240, barW = w - labelW - 96;
    bars.forEach(function (b, i) {
      var yy = y + i * rowH;
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(255,255,255,0.86)";
      ctx.font = "700 28px " + SANS;
      ctx.fillText(b.label, x, yy + 20);
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      rr(ctx, x + labelW, yy, barW, 18, 9);
      ctx.fill();
      var g = ctx.createLinearGradient(x + labelW, 0, x + labelW + barW, 0);
      g.addColorStop(0, "#ff7aa2");
      g.addColorStop(1, "#ffb184");
      ctx.fillStyle = g;
      rr(ctx, x + labelW, yy, Math.max(18, barW * Math.max(0, Math.min(100, b.pct)) / 100), 18, 9);
      ctx.fill();
      ctx.textAlign = "right";
      ctx.fillStyle = "#ffd0dd";
      ctx.font = "800 26px " + SANS;
      ctx.fillText(Math.round(b.pct) + "%", x + w, yy + 20);
    });
    return y + bars.length * rowH;
  }

  function footer(ctx, cx, y, note) {
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = "600 26px " + SANS;
    ctx.fillText(note || "3분이면 끝나는 연애 테스트", cx, y);
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.font = "800 28px " + SANS;
    ctx.fillText(URL_TXT, cx, y + 42);
  }

  /* 1인 결과 카드 — 기본 1080 x 1350 (4:5), d.story면 1080 x 1920 (9:16) */
  function drawSingle(canvas, d) {
    var story = !!(d && d.story);
    var W = 1080, H = story ? 1920 : 1350;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext("2d");
    bg(ctx, W, H, ["#2b0f1e", "#4d1130", "#7a1a45"]);
    var cx = W / 2;

    brandLine(ctx, cx, story ? 136 : 92);

    // 내용은 오프스크린에 그린 뒤 높이를 재서 가운데로 옮긴다
    var off = document.createElement("canvas");
    off.width = W; off.height = 1100;
    var c2 = off.getContext("2d");
    var y = 0;

    c2.textAlign = "center";
    c2.fillStyle = "#ffb3c9";
    c2.font = "800 26px " + SANS;
    c2.fillText(d.kicker, cx, y + 26);
    y += 56;

    if (d.value) {
      var v = String(d.value) + (d.valueSuffix || "");
      var size = fitSize(c2, v, 920, 190, 80, "700", SERIF);
      c2.font = "700 " + size + "px " + SERIF;
      var grad = c2.createLinearGradient(0, y, 0, y + size);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.6, "#ffc7d8");
      grad.addColorStop(1, "#ffb184");
      c2.fillStyle = grad;
      c2.fillText(v, cx, y + size * 0.8);
      y += size + 24;
    }

    c2.font = "400 108px " + SANS;
    c2.fillStyle = "#fff";
    c2.fillText(d.emoji || "💗", cx, y + 92);
    y += 122;

    var ts = fitSize(c2, d.title, 900, 88, 44, "700", SERIF);
    c2.font = "700 " + ts + "px " + SERIF;
    c2.fillStyle = "#ffffff";
    c2.fillText(d.title, cx, y + ts * 0.8);
    y += ts + 20;

    c2.font = "600 32px " + SANS;
    c2.fillStyle = "#ffd3df";
    y = drawWrap(c2, d.subtitle || "", cx, y + 20, 840, 46, 2);
    y += 26;

    y = chipsRow(c2, d.chips, cx, y, 880) + 10;

    if (d.bars && d.bars.length) {
      var bx = 110, bw = W - 220;
      y += 22;
      c2.fillStyle = "rgba(255,255,255,0.07)";
      rr(c2, bx - 34, y - 24, bw + 68, d.bars.slice(0, 5).length * 74 + 40, 30);
      c2.fill();
      y = barsBlock(c2, d.bars.slice(0, 5), bx, y + 4, bw, 74);
    }

    var contentH = y;
    var top = story ? 280 : 210, bottom = H - (story ? 200 : 150);
    var offset = top + Math.max(0, (bottom - top - contentH) / 2);
    ctx.drawImage(off, 0, 0, W, 1100, 0, offset, W, 1100);

    footer(ctx, cx, H - (story ? 120 : 96));
    return canvas;
  }

  /* 2인 궁합 카드 — 1080 x 1920 (9:16) */
  function drawCouple(canvas, d) {
    var W = 1080, H = 1920;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext("2d");
    bg(ctx, W, H, ["#2b0f1e", "#4d1130", "#7a1a45"]);
    var cx = W / 2;

    brandLine(ctx, cx, 128);

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffb3c9";
    ctx.font = "900 28px " + SANS;
    ctx.fillText("우리 궁합", cx, 224);

    // names
    var names = d.names[0] + "  ♥  " + d.names[1];
    var ns = fitSize(ctx, names, 920, 76, 34, "700", SERIF);
    ctx.font = "700 " + ns + "px " + SERIF;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(names, cx, 340);

    // score
    var score = String(d.value) + "%";
    var ss = fitSize(ctx, score, 960, 340, 130, "700", SERIF);
    ctx.font = "700 " + ss + "px " + SERIF;
    var grad = ctx.createLinearGradient(0, 400, 0, 400 + ss);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.55, "#ffc7d8");
    grad.addColorStop(1, "#ffb184");
    ctx.fillStyle = grad;
    ctx.fillText(score, cx, 400 + ss * 0.78);

    var ty = 400 + ss * 0.78 + 84;
    var tsz = fitSize(ctx, d.title, 920, 54, 26, "700", SERIF);
    ctx.font = "700 " + tsz + "px " + SERIF;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(d.title, cx, ty);

    // type pair
    var tp = d.emojiA + " " + d.typeA + "  ×  " + d.emojiB + " " + d.typeB;
    var tpSize = fitSize(ctx, tp, 900, 30, 19, "600", SANS);
    ctx.font = "600 " + tpSize + "px " + SANS;
    ctx.fillStyle = "#ffd3df";
    ctx.fillText(tp, cx, ty + 62);

    // bars card
    var cardY = ty + 132;
    var rows = d.bars ? d.bars.length : 0;
    if (rows) {
      var cardX = 86, cardW = W - 172, cardH = rows * 92 + 118;
      ctx.fillStyle = "rgba(255,255,255,0.07)";
      rr(ctx, cardX, cardY, cardW, cardH, 34);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 2;
      rr(ctx, cardX, cardY, cardW, cardH, 34);
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(255,255,255,0.62)";
      ctx.font = "800 24px " + SANS;
      ctx.fillText("영역별 궁합", cardX + 36, cardY + 50);

      barsBlock(ctx, d.bars, cardX + 36, cardY + 84, cardW - 72, 92);
      cardY = cardY + cardH;
    }

    // highlight
    if (d.highlight) {
      var hw = 920;
      ctx.font = "600 32px " + SANS;
      var lines = wrap(ctx, d.highlight, hw - 80);
      if (lines.length > 2) lines = lines.slice(0, 2);
      var textH = lines.length * 46;
      var boxH = textH + 100;
      var topY = cardY + 28;
      var avail = (H - 250) - topY;
      var boxY = topY + Math.max(0, (avail - boxH) / 2);

      ctx.fillStyle = "rgba(255,255,255,0.08)";
      rr(ctx, cx - hw / 2, boxY, hw, boxH, 30);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = 2;
      rr(ctx, cx - hw / 2, boxY, hw, boxH, 30);
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "600 32px " + SANS;
      for (var li = 0; li < lines.length; li++) {
        ctx.fillText(lines[li], cx, boxY + 56 + li * 46);
      }
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = "700 24px " + SANS;
      ctx.fillText("우리가 제일 잘 맞는 포인트", cx, boxY + 56 + textH + 24);
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = "600 28px " + SANS;
    ctx.fillText("우리도 해보기 · 12문항 · 3분", cx, H - 158);

    footer(ctx, cx, H - 100, "링크 받은 사람과 바로 궁합");
    return canvas;
  }

  function ready() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load('700 40px "Gowun Batang"'),
      document.fonts.load('400 40px "Noto Sans KR"'),
      document.fonts.load('700 40px "Noto Sans KR"'),
      document.fonts.load('900 40px "Noto Sans KR"')
    ]).catch(function () {});
  }

  function roundRectPath(ctx, x, y, w, h, r) { rr(ctx, x, y, w, h, r); }

  root.CARD = {
    ready: ready,
    drawSingle: drawSingle,
    drawCouple: drawCouple,
    rr: roundRectPath
  };
})(window);
