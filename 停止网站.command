#!/bin/zsh

launch_label="com.sieger.website.preview"

if launchctl remove "$launch_label" >/dev/null 2>&1; then
  printf '\nRege 官网预览已停止。\n\n'
else
  printf '\nRege 官网当前没有通过启动器运行。\n\n'
fi
