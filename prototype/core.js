(function initQuadropCore(globalObj) {
  const SIZE = 6;
  const EMPTY = 0;
  const STONE = -1;
  const GRAVITY = [
    { name: "down", arrow: "↓", dr: 1, dc: 0 },
    { name: "left", arrow: "←", dr: 0, dc: -1 },
    { name: "up", arrow: "↑", dr: -1, dc: 0 },
    { name: "right", arrow: "→", dr: 0, dc: 1 }
  ];

  const STAGES = [
    { score: 300, target: 4, stones: 0, pool: [1, 2], time: 180 },
    { score: 450, target: 4, stones: 0, pool: [1, 2], time: 180 },
    { score: 650, target: 5, stones: 1, pool: [1, 2], time: 180 },
    { score: 900, target: 5, stones: 2, pool: [1, 2, 3], time: 180 },
    { score: 1200, target: 6, stones: 2, pool: [1, 2, 3], time: 180 },
    { score: 1550, target: 6, stones: 3, pool: [1, 2, 3], time: 170 },
    { score: 1950, target: 7, stones: 3, pool: [1, 2, 3, 4], time: 170 },
    { score: 2400, target: 7, stones: 4, pool: [1, 2, 3, 4], time: 160 },
    { score: 2900, target: 8, stones: 4, pool: [1, 2, 3, 4], time: 160 },
    { score: 3500, target: 8, stones: 5, pool: [1, 2, 3, 4], time: 150 }
  ];

  function createEmptyBoard() {
    return Array.from({ length: SIZE }, () => Array(SIZE).fill(EMPTY));
  }

  function cloneBoard(src) {
    return src.map((row) => [...row]);
  }

  function inBounds(r, c) {
    return r >= 0 && r < SIZE && c >= 0 && c < SIZE;
  }

  function cellToIndex(r, c) {
    return r * SIZE + c;
  }

  function hasEmptyCell(src) {
    for (let r = 0; r < SIZE; r += 1) {
      for (let c = 0; c < SIZE; c += 1) {
        if (src[r][c] === EMPTY) return true;
      }
    }
    return false;
  }

  function maxTile(src) {
    let max = 0;
    for (let r = 0; r < SIZE; r += 1) {
      for (let c = 0; c < SIZE; c += 1) {
        if (src[r][c] > max) max = src[r][c];
      }
    }
    return max;
  }

  function randomTile(pool, rngFn) {
    const rng = typeof rngFn === "function" ? rngFn : Math.random;
    return pool[Math.floor(rng() * pool.length)];
  }

  function getPreferredOrder(cells, gravity) {
    const items = [...cells];
    items.sort((a, b) => {
      if (gravity.name === "down") {
        if (b.r !== a.r) return b.r - a.r;
        return a.c - b.c;
      }
      if (gravity.name === "up") {
        if (a.r !== b.r) return a.r - b.r;
        return a.c - b.c;
      }
      if (gravity.name === "left") {
        if (a.c !== b.c) return a.c - b.c;
        return a.r - b.r;
      }
      if (b.c !== a.c) return b.c - a.c;
      return a.r - b.r;
    });
    return items;
  }

  function findComponents(src) {
    const visited = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
    const dirs = [
      { dr: 1, dc: 0 },
      { dr: -1, dc: 0 },
      { dr: 0, dc: 1 },
      { dr: 0, dc: -1 }
    ];
    const comps = [];

    for (let r = 0; r < SIZE; r += 1) {
      for (let c = 0; c < SIZE; c += 1) {
        const value = src[r][c];
        if (value <= 0 || visited[r][c]) continue;

        const queue = [{ r, c }];
        const cells = [];
        visited[r][c] = true;

        while (queue.length) {
          const cur = queue.shift();
          cells.push(cur);

          for (const d of dirs) {
            const nr = cur.r + d.dr;
            const nc = cur.c + d.dc;
            if (!inBounds(nr, nc)) continue;
            if (visited[nr][nc] || src[nr][nc] !== value) continue;
            visited[nr][nc] = true;
            queue.push({ r: nr, c: nc });
          }
        }

        if (cells.length >= 2) {
          comps.push({ value, cells });
        }
      }
    }
    return comps;
  }

  function resolveMerges(initialBoard, gravityDir) {
    let src = cloneBoard(initialBoard);
    let gained = 0;
    let chainCount = 0;

    while (true) {
      const comps = findComponents(src);
      if (!comps.length) break;

      chainCount += 1;
      const next = cloneBoard(src);

      for (const comp of comps) {
        const ordered = getPreferredOrder(comp.cells, gravityDir);
        const pairCount = Math.floor(ordered.length / 2);
        const remainder = ordered.length % 2;

        for (const cell of ordered) {
          next[cell.r][cell.c] = EMPTY;
        }

        for (let i = 0; i < pairCount; i += 1) {
          const cell = ordered[i];
          const newVal = comp.value + 1;
          next[cell.r][cell.c] = newVal;
          gained += 10 * newVal;
        }

        for (let i = 0; i < remainder; i += 1) {
          const cell = ordered[pairCount + i];
          next[cell.r][cell.c] = comp.value;
        }
      }

      src = next;
    }

    if (chainCount > 0) gained += chainCount * chainCount * 5;
    return { board: src, gained, chainCount };
  }

  function stepMove(src, gravityDir) {
    const next = cloneBoard(src);
    let moved = false;

    const rStart = gravityDir.dr > 0 ? SIZE - 1 : 0;
    const rEnd = gravityDir.dr > 0 ? -1 : SIZE;
    const rStep = gravityDir.dr > 0 ? -1 : 1;

    const cStart = gravityDir.dc > 0 ? SIZE - 1 : 0;
    const cEnd = gravityDir.dc > 0 ? -1 : SIZE;
    const cStep = gravityDir.dc > 0 ? -1 : 1;

    for (let r = rStart; r !== rEnd; r += rStep) {
      for (let c = cStart; c !== cEnd; c += cStep) {
        if (next[r][c] <= 0) continue;
        const nr = r + gravityDir.dr;
        const nc = c + gravityDir.dc;
        if (!inBounds(nr, nc)) continue;
        if (next[nr][nc] !== EMPTY) continue;
        next[nr][nc] = next[r][c];
        next[r][c] = EMPTY;
        moved = true;
      }
    }

    return { board: next, moved };
  }

  function applyGravity(initialBoard, gravityDir) {
    let src = cloneBoard(initialBoard);
    while (true) {
      const step = stepMove(src, gravityDir);
      src = step.board;
      if (!step.moved) break;
    }
    return src;
  }

  function isBlocker(value) {
    return value === STONE;
  }

  // Compression rule (strict): after gravity settles, a tile becomes stone only when
  // both its front and back adjacent cells on the gravity axis are blocked by wall or stone.
  function getCompressionCells(src, gravityDir) {
    const cells = [];
    for (let r = 0; r < SIZE; r += 1) {
      for (let c = 0; c < SIZE; c += 1) {
        if (src[r][c] <= 0) continue;

        const fr = r + gravityDir.dr;
        const fc = c + gravityDir.dc;
        const br = r - gravityDir.dr;
        const bc = c - gravityDir.dc;

        const frontBlocked = !inBounds(fr, fc) || isBlocker(src[fr][fc]);
        const backBlocked = !inBounds(br, bc) || isBlocker(src[br][bc]);

        if (frontBlocked && backBlocked) cells.push({ r, c });
      }
    }
    return cells;
  }

  function applyCompression(initialBoard, gravityDir) {
    const src = cloneBoard(initialBoard);
    const compressed = getCompressionCells(src, gravityDir);
    for (const cell of compressed) src[cell.r][cell.c] = STONE;
    return { board: src, count: compressed.length, cells: compressed };
  }

  function simulateTurn(initialBoard, placeCell, tileValue, currentGravityIndex) {
    const placed = cloneBoard(initialBoard);
    placed[placeCell.r][placeCell.c] = tileValue;

    const merged = resolveMerges(placed, GRAVITY[currentGravityIndex]);
    const newGravityIndex = (currentGravityIndex + 1) % GRAVITY.length;
    const fallen = applyGravity(merged.board, GRAVITY[newGravityIndex]);
    const compressed = applyCompression(fallen, GRAVITY[newGravityIndex]);
    const penalty = compressed.count * 15;

    return {
      finalBoard: compressed.board,
      newGravityIndex,
      gained: merged.gained,
      penalty,
      chainCount: merged.chainCount,
      compressCells: compressed.cells
    };
  }

  function seededStoneCells(count) {
    const pattern = [
      { r: 0, c: 0 },
      { r: 0, c: SIZE - 1 },
      { r: SIZE - 1, c: 0 },
      { r: SIZE - 1, c: SIZE - 1 },
      { r: 2, c: 2 },
      { r: 3, c: 3 }
    ];
    return pattern.slice(0, count);
  }

  const api = {
    SIZE,
    EMPTY,
    STONE,
    GRAVITY,
    STAGES,
    createEmptyBoard,
    cloneBoard,
    inBounds,
    cellToIndex,
    hasEmptyCell,
    maxTile,
    randomTile,
    findComponents,
    resolveMerges,
    applyGravity,
    getCompressionCells,
    applyCompression,
    simulateTurn,
    seededStoneCells
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalObj.QuadropCore = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
