module.exports = {
  apps: [
    {
      name: "delapanbelas",
      script: "npm",
      args: "start -- -p 3004",
      cwd: "./",
      watch: false,
      max_memory_restart: "1G",
      env: {
        NODE_ENV: "production",
        PORT: 3004,
      },
    },
  ],
};
