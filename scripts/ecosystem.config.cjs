module.exports = {
  apps: [
    {
      name: 'agentic-mail',
      script: 'npx',
      args: 'tsx src/server.ts',
      cwd: '/home/hermes_research/projects/agentic-mail/backend',
      env: {
        NODE_ENV: 'production',
      },
      max_memory_restart: '500M',
      autorestart: true,
      watch: false,
      max_restarts: 10,
      restart_delay: 5000,
      log_file: '/home/hermes_research/projects/agentic-mail/logs/pm2-combined.log',
      out_file: '/home/hermes_research/projects/agentic-mail/logs/pm2-out.log',
      error_file: '/home/hermes_research/projects/agentic-mail/logs/pm2-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
  ],
};
