#!/bin/bash

APP_NAME="shudu"
APP_DIR="/home/shudu"

get_port() {
    PORT=$(grep VITE_PORT "$APP_DIR/.env" 2>/dev/null | cut -d '=' -f2)
    echo ${PORT:-5173}
}

show_menu() {
    clear
    echo "================================"
    echo "       数独游戏 管理菜单"
    echo "================================"
    echo ""
    echo "  1. 启动"
    echo "  2. 停止"
    echo "  3. 编译"
    echo "  4. 拉取"
    echo "  0. 退出"
    echo ""
    echo "================================"
    echo -n "请选择 [0-4]: "
}

start_app() {
    pm2 describe $APP_NAME > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo "服务已在运行中，先停止..."
        pm2 delete $APP_NAME
    fi
    cd $APP_DIR
    if [ ! -d "dist" ]; then
        echo "未编译，请先执行编译！"
        return
    fi
    pm2 serve dist "$(get_port)" --name $APP_NAME --spa
    pm2 save
    echo "启动成功！"
}

stop_app() {
    pm2 describe $APP_NAME > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        pm2 delete $APP_NAME
        pm2 save
        echo "已停止"
    else
        echo "服务未运行"
    fi
}

build_app() {
    echo "正在编译..."
    cd $APP_DIR
    npm run build
    echo "编译完成！"
}

pull_app() {
    echo "正在拉取..."
    cd $APP_DIR
    git pull
    npm install
    echo "拉取完成！"
}

while true; do
    show_menu
    read choice
    echo ""
    case $choice in
        1) start_app ;;
        2) stop_app ;;
        3) build_app ;;
        4) pull_app ;;
        0) echo "再见！"; exit 0 ;;
        *) echo "无效选项" ;;
    esac
    echo ""
    echo -n "按回车继续..."
    read
done
