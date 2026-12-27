---
title: Linux 服务化的几种方式
date: '2022-12-13'
tags:
  - Linux
description: 使用 nohub 命令，例如运行一个 java 项目
category: 博客专栏
cover: >-
  https://image.felix.garden/image/picture/Linux%E6%9C%8D%E5%8A%A1%E5%8C%96%E7%9A%84%E5%87%A0%E7%A7%8D%E6%96%B9%E5%BC%8F/cover.png
---
## nohup

使用 nohub 命令，例如运行一个 java 项目

```shell
nohub java -jar xxx.jar
```

## tmux 

`tmux` 全程 `terminal multiplexer` 意思是终端多路复用器。它可以启动一个新的终端进程，可以通过一些命令在当前终端和新终端之间来回切换。

因此，可以在新的终端进程中运行程序，然后使用命令切回到现有的终端即可。

tmux 一些常用的命令：

创建一个新的进程

```shell
tmux
```

回到当前终端

```shell
使用 control + b，再使用 d 即可
```

回到新的进程中

```shell
tmux attach
```

## systemd

`nohub` 和 `tmux` 的方法，都无法应对程序崩溃的情况，程序崩溃后需要人为重启。将程序执行改为系统服务，即可解决该问题。

此处使用 Unbuntu 的创建服务的方式举例：

创建一个配置文件 `my-program.service`

```shell
[Unit]
Description= a service for java # 服务的描述
After=netwprk.target
StartLimitIntervalSec=0
[Service]
Type=simple
Restart=always # 自动重启
RestartSec=1
User=root
ExecStart=java -jar my-program.jar # 服务启动命令

[Install]
WantedBy=multi-user.target
```

创建完成后，启动服务即可。

```shell
systemctl start my-program
```

服务配置详细信息，可以参考[这里](https://www.freedesktop.org/software/systemd/man/systemd.service.html)

## Docker

使用 docker 启动程序，在启动参数上加 `-d` 参数即可。

```shell
docker run -d my-program-image
```







