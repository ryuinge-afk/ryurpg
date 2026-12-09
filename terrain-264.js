'use strict';

// The same world-space sampling is used by the village worker, regional maps
// and the live camera. Material pixels belong to floor geometry only.
globalThis.RYU_TERRAIN_264 = (() => {
  const file = 'terrain-264/materials.webp';
  const cell = 256;
  const gutter = 8;
  const stride = cell + 2 * gutter;
  // Atlas row order and world-unit period. Rectangular periods foreshorten
  // the horizontal walking plane without stretching a sample over the map.
  const materials = {
    grass: [0, 196, 140], flagstone: [1, 142, 104],
    loam: [2, 173, 127], woodland: [3, 185, 141],
    snow: [4, 227, 161], iceRoad: [5, 146, 104],
    sand: [6, 215, 155], desertRoad: [7, 169, 122],
    asphalt: [8, 172, 127], sidewalk: [9, 150, 112],
    garden: [10, 190, 144], gardenPath: [11, 155, 114],
    nightSlate: [12, 178, 129], courtyard: [13, 192, 142],
    oak: [14, 185, 132], basalt: [15, 157, 115],
    hallRunner: [16, 105, 76], raidRunner: [17, 105, 76],
    terrazzo: [18, 148, 112], redClay: [19, 169, 121],
    stoneVerge: [20, 142, 104], dirtVerge: [21, 172, 125],
    snowVerge: [22, 159, 117], gardenVerge: [23, 155, 114]
  };
  let atlas;
  const tiles = new Map();
  const patches = new Map();
  let patterns = new WeakMap();

  function useAtlas(image) {
    if (!image || image === atlas || !(image.naturalWidth || image.width)) return;
    atlas = image;
    reset();
  }

  function reset(){tiles.clear();patches.clear();patterns=new WeakMap();}

  function pattern(ctx, name) {
    const spec = materials[name];
    if (!atlas || !spec) return null;
    let cache = patterns.get(ctx);
    if (!cache) {
      cache = new Map();
      patterns.set(ctx, cache);
    }
    if (cache.has(name)) return cache.get(name);
    let tile = tiles.get(name);
    const [index, width, height] = spec;
    if (!tile) {
      tile = typeof OffscreenCanvas === 'function'
        ? new OffscreenCanvas(cell, cell)
        : Object.assign(document.createElement('canvas'), { width: cell, height: cell });
      tile.getContext('2d', { alpha: index >= 20 }).drawImage(atlas,
        (index % 4) * stride + gutter, Math.floor(index / 4) * stride + gutter, cell, cell, 0, 0, cell, cell);
      tiles.set(name, tile);
    }
    const sample = ctx.createPattern(tile, 'repeat');
    if (!sample) return null;
    sample.setTransform({ a: width / cell, d: height / cell });
    cache.set(name, sample);
    return sample;
  }

  function patch(ctx, name, x, y, width, height, opacity) {
    if (!atlas) return;
    const key = [name, width, height].join('/');
    let canvas = patches.get(key);
    if (!canvas) {
      canvas = typeof OffscreenCanvas === 'function'
        ? new OffscreenCanvas(width, height)
        : Object.assign(document.createElement('canvas'), { width, height });
      const brush = canvas.getContext('2d');
      brush.fillStyle = pattern(brush, name);
      brush.fillRect(0, 0, width, height);
      brush.scale(width / 2, height / 2);
      const fade = brush.createRadialGradient(1, 1, 0, 1, 1, 1);
      fade.addColorStop(0, '#fff');
      fade.addColorStop(.46, '#fffffff0');
      fade.addColorStop(1, '#ffffff00');
      brush.globalCompositeOperation = 'destination-in';
      brush.fillStyle = fade;
      brush.fillRect(0, 0, 2, 2);
      patches.set(key, canvas);
    }
    ctx.save();
    ctx.globalAlpha *= opacity;
    ctx.drawImage(canvas, x - width / 2, y - height / 2);
    ctx.restore();
  }

  function route(points) {
    const path = new Path2D();
    points.forEach(([x, y], i) => i ? path.lineTo(x, y) : path.moveTo(x, y));
    return path;
  }

  // Paint thin, increasingly dense shoulders in world space. The main texture
  // remains sharp and adjacent cached floor tiles sample the same edge.
  function blend(ctx, path, fill, width = 0, shoulder = fill) {
    ctx.save();
    const opacity = ctx.globalAlpha;
    ctx.lineJoin = ctx.lineCap = 'round';
    const core = width ? Math.max(1, width - 12) : 0;
    const widths = [34, 26, 18, 10, 4], alpha = [.10, .19, .32, .49, .69];
    for (let i = 0; i < widths.length; i++) {
      ctx.strokeStyle = i < 2 ? shoulder : fill;
      ctx.lineWidth = core + widths[i];
      ctx.globalAlpha = opacity * alpha[i];
      ctx.stroke(path);
    }
    ctx.globalAlpha = opacity;
    if (core) {
      ctx.lineWidth = core;
      ctx.strokeStyle = fill;
      ctx.stroke(path);
    } else {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    ctx.restore();
  }

  return { file, useAtlas, reset, pattern, patch, route, blend };
})();

