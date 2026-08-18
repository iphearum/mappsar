const path = require("node:path");

const root = __dirname;
const frontendPort = String(process.env.APP_PORT || 3100);
const graphhopperRegion =
  process.env.GRAPHHOPPER_REGION === "greater-mekong"
    ? "greater-mekong"
    : "cambodia";
const graphhopperDataFile =
  process.env.GRAPHHOPPER_DATA_FILE ||
  (graphhopperRegion === "greater-mekong"
    ? "maps/greater-mekong-latest.osm.pbf"
    : "maps/cambodia-latest.osm.pbf");
const graphhopperCache =
  process.env.GRAPHHOPPER_CACHE ||
  (graphhopperRegion === "greater-mekong"
    ? "maps/graphhopper-cache-greater-mekong"
    : "maps/graphhopper-cache");
const graphhopperMinHeap =
  process.env.GRAPHHOPPER_XMS ||
  (graphhopperRegion === "greater-mekong" ? "4g" : "2g");
const graphhopperMaxHeap =
  process.env.GRAPHHOPPER_XMX ||
  (graphhopperRegion === "greater-mekong" ? "8g" : "2g");

module.exports = {
  apps: [
    {
      name: "graph",
      cwd: path.join(root),
      script: "/usr/bin/java",
      args: [
        "-XX:TieredStopAtLevel=1",
        `-Xms${graphhopperMinHeap}`,
        `-Xmx${graphhopperMaxHeap}`,
        `-Ddw.graphhopper.datareader.file=${graphhopperDataFile}`,
        `-Ddw.graphhopper.graph.location=${graphhopperCache}`,
        "-jar",
        path.join(root, "graphhopper", "graphhopper-web-11.0.jar"),
        "server",
        path.join(root, "graphhopper", "config.yml"),
      ],
      interpreter: "none",
      exec_mode: "fork",
      autorestart: true,
      restart_delay: 5000,
      min_uptime: 10000,
      kill_timeout: 30000,
      max_memory_restart:
        process.env.GRAPHHOPPER_MAX_MEMORY_RESTART ||
        (graphhopperRegion === "greater-mekong" ? "8500M" : "2500M"),
      time: true,
    },
    {
      name: "route-api",
      cwd: path.join(root),
      script: path.join(root, ".venv", "bin", "uvicorn"),
      args: "main:app --host 0.0.0.0 --port 8100",
      interpreter: "none",
      autorestart: true,
      restart_delay: 3000,
      kill_timeout: 15000,
      time: true,
      env: {
        APP_HOST: "0.0.0.0",
        APP_PORT: "8100",
        APP_RELOAD: "false",
        PYTHONUNBUFFERED: "1",
      },
    }
  ],
};