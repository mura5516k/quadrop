const assert = require("assert");
const Q = require("../prototype/core.js");

function boardFrom(rows) {
  return rows.map((r) => [...r]);
}

function run() {
  // T1: empty board
  const b0 = Q.createEmptyBoard();
  assert.strictEqual(b0.length, 6);
  assert.strictEqual(b0[0].length, 6);

  // T2: merge pair
  const b1 = boardFrom([
    [1, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0]
  ]);
  const m1 = Q.resolveMerges(b1, Q.GRAVITY[0]);
  assert.strictEqual(m1.board[0][0], 2);
  assert.ok(m1.gained > 0);

  // T3: gravity rotates by index step in simulate
  const sim0 = Q.simulateTurn(Q.createEmptyBoard(), { r: 0, c: 0 }, 1, 0);
  assert.strictEqual(sim0.newGravityIndex, 1);

  // T4: gravity fall with stone block
  const b2 = boardFrom([
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
    [2, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
    [-1, 0, 0, 0, 0, 0]
  ]);
  const g1 = Q.applyGravity(b2, Q.GRAVITY[0]);
  assert.strictEqual(g1[4][0], 2);

  // T5: compression strict (wall + stone sandwich on gravity axis)
  const b3 = boardFrom([
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
    [-1, 2, 0, 0, 0, 0]
  ]);
  // gravity right: tile at (5,1) has back stone (5,0) and front wall (5,2..5)? wait adjacent at (5,2)=0, so no
  // construct true sandwich for right direction using wall at front and stone back
  b3[5][5] = 2;
  b3[5][4] = -1;
  const c1 = Q.getCompressionCells(b3, Q.GRAVITY[3]);
  assert.ok(c1.some((x) => x.r === 5 && x.c === 5));

  // T6: has empty cell false
  const b4 = Array.from({ length: 6 }, () => Array(6).fill(1));
  assert.strictEqual(Q.hasEmptyCell(b4), false);

  // T7: max tile
  b4[1][1] = 9;
  assert.strictEqual(Q.maxTile(b4), 9);

  // T8: seeded stones count
  assert.strictEqual(Q.seededStoneCells(3).length, 3);

  console.log("All core tests passed.");
}

run();
