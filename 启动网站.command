#!/bin/zsh

set -e

site_directory="${0:A:h}"
preview_url="http://127.0.0.1:5173/"
preview_log="/tmp/sieger-website-preview.log"
launch_label="com.sieger.website.preview"

cd "$site_directory"

if ! command -v npm >/dev/null 2>&1; then
  printf '\n未找到 Node.js / npm。请先安装 Node.js，再重新双击此文件。\n\n'
  read -r
  exit 1
fi

if [[ ! -d node_modules ]]; then
  printf '\n正在首次安装网站依赖，请稍候……\n\n'
  npm install
fi

if curl --silent --max-time 2 "$preview_url" | /usr/bin/grep -q 'Sieger'; then
  printf '\nSieger 官网已经在运行，正在打开浏览器……\n\n'
  open "$preview_url"
  exit 0
fi

printf '\n正在后台启动 Sieger 官网预览……\n'
npm_path="$(command -v npm)"
launch_command="cd ${(q)site_directory} && exec ${(q)npm_path} run dev -- --host 127.0.0.1 --port 5173 --strictPort >> ${(q)preview_log} 2>&1"

launchctl remove "$launch_label" >/dev/null 2>&1 || true
: > "$preview_log"
launchctl submit -l "$launch_label" -- /bin/zsh -lc "$launch_command"

for attempt in {1..40}; do
  if curl --silent --max-time 1 "$preview_url" | /usr/bin/grep -q 'Sieger'; then
    printf '启动成功：%s\n' "$preview_url"
    printf '网站会在后台保持运行；需要停止时请双击“停止网站.command”。\n\n'
    open "$preview_url"
    exit 0
  fi
  sleep 0.25
done

launchctl remove "$launch_label" >/dev/null 2>&1 || true
printf '\n网站启动失败。最近的启动日志如下：\n\n'
tail -n 30 "$preview_log"
printf '\n请保留此窗口并把上面的内容发给开发人员。\n'
read -r
exit 1
