// Evaluate in a fresh oyun.html page before starting a match, then close the page.
() =>
  maps.map(([name], i) => {
    const check = (ok, reason) => {
      if (!ok) throw Error(name + " / " + reason);
    };
    mode = "V";
    mi = i;
    config = {};
    crates = [];
    objective = null;
    prepareMap();
    makeCrates();
    check(crates.length === 6, "pickups");
    check(
      squads.every((group) => group.length === 7),
      "spawns",
    );
    check(
      !squads[0].some((p) => squads[1].some((q) => clear(p, q))),
      "spawn sightline",
    );
    const costs = [];
    for (const [side, squad] of squads.entries()) {
      for (const v of squad) {
        for (mode of Object.keys(modes)) {
          const yaw = spawnHeading({ ...v, side });
          check(
            clear(v, { x: v.x - 3 * sin(yaw), z: v.z - 3 * cos(yaw) }, 0.36),
            "facing a wall",
          );
        }
        for (const s of sites) check(!clear(v, s, 0.35), "direct run to site");
      }
      for (const site of sites) {
        const path = routeLine(side, site),
          first = path.find((p) => dist(p, path[0]) > 7);
        check(first && dist(path.at(-1), site) < 0.01, "unreachable");
        costs.push(fieldFor(site).cost.get(path[0]));
        const seen = new Set([path[0]]);
        for (let p of seen)
          for (let v of p.edges) if (dist(v, first) > 2) seen.add(v);
        check(seen.has(path.at(-1)), "exit bottleneck");
      }
    }
    const gap =
      Math.abs(Math.min(...costs.slice(0, 2)) - Math.min(...costs.slice(2))) /
      4.6;
    check(gap < 1.1, "arrival time");
    for (let bots of [0, 1]) {
      const id = "T" + version23[Math.floor(mi / 4) + bots * 5] + "VABCDEF";
      check(
        mapFrom(id, i % 4) === i &&
          botRoom(id) === !!bots &&
          roomMode(id) === "V",
        "room id",
      );
    }
    mode = "V";
    left = 180;
    scores = [0, 0];
    team = { test: { hp: 100, side: 0 } };
    const o = convoy,
      step = () => {
        Object.assign(team.test, { x: o.x, z: o.z });
        tickConvoy(0.1);
        check(free(o.x, o.z, 0.39), "convoy overlap");
      };
    for (let j = 0; j < 100; j++) step();
    let before = o.travel;
    team.test.hp = 0;
    for (let j = 0; j < 70; j++) tickConvoy(0.1);
    check(o.travel < before, "rollback");
    team.test.hp = 100;
    for (let j = 0; j < 1800 && left; j++) step();
    check(scores[0] === 1, "convoy");
    return [name, ...costs.map(Math.round), +gap.toFixed(2)];
  });
