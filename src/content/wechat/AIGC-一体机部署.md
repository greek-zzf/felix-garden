---
title: AIGC 一体机部署
date: '2026-10-22'
tags: []
description: 部署分为一下几种服务。
---
部署分为一下几种服务。

 - Java 服务。后台管理 admin，用户前台 user，agent 服务，schedule 调度服务。
 - 前端服务。后台管理页面，用户前台页面。
 - Nginx。配置好端口转发。
 - 插件服务。comfyui 插件和webui 插件。
 - 容器服务。用于运行 comfyui 和 webui。

部署环境：

- java 1.8
- ubuntu 22
- openresty nginx
- redis。需要开启密码登陆，密码为 8SxmFQux8dq63pZ5GgEG
- mysql 5.7。需要新增一个用户 aigc ，密码是 8SxmFQux8dq63pz5GgEG
- 将 sql 文件夹导入到 mysql 即可。

## Java 服务部署

准备 jdk 1.8 的环境即可。

- 新建文件夹 /opt/aigc-aio/backend/
- 在 /opt/aigc-aio/backend/ 继续新建文件夹。`admin` `agent` `schedule` `user` 。分别对应前面提到的四种服务。
- 将对应的压缩包，解压到对应的目录中。目录中的内容大致如下，拿 admin 举例。
	- application.yml 配置文件
	- start.sh 启动脚本
	- rayvision-aigc-aio-admin-beta.jar。启动的 jar 包
- 给脚本赋予权限 chmod +x start.sh
- 运行start.sh 脚本即可启动服务。其他几个以此类推。

## 前端服务

- 新建文件夹 /opt/aigc-aio/frontend
- 在文件夹 /opt/aigc-aio/frontend 继续新建，`admin` `user` 
- 将对应的压缩包，解压到对应的目录中。拿 admin 举例，包含 aio-patch,assets，index.html。user 内容结构和 admin 不一样，出现不同的文件夹，不用怀疑。

## Nginx 服务

准备好 openresty nginx。

- 找到 nginx 的配置文件夹。我的电脑在 /usr/local/openresty/nginx 下。
- 文件夹结构应该包含 `conf.d` 和 `conf` 两个文件夹。
- 将 nginx 的配置压缩包解压。其中的 nginx.conf 文件，放到 conf 文件夹中，提示有相同文件替换即可。将 conf.d 的中的文件，全部放到 conf.d 文件夹中即可。
- 这几个配置文件记得提前修改好，ip 信息。

## 插件服务

- 解压之后，根据下一节容器服务的配置，放到对应的位置即可，相应的配置都有说明。

## 容器服务

- 新建文件夹 /opt/ruiying_aigc
- 将压缩包解压到该文件夹即可。解压后 /opt/ruiying_aigc 结构如下。
	- aigc-docker 
	- sd-service 
- 进入 aigc-docker 有一个 docker-compose.yml 文件。配置了 webui 和 comfyui 端口和挂载输出目录，插件，模型的位置信息，信息尽量不改。例如

```yml
  comfy-2:
    image: ghcr.io/ai-dock/comfyui:v2-cuda-12.1.1-base-22.04
    container_name: comfy-gpu1
    restart: unless-stopped
    security_opt:
      - seccomp:unconfined
    environment:
      - CUDA_VISIBLE_DEVICES=1
      - COMFYUI_PORT=8188
      - WEB_ENABLE_AUTH=false
      - OPENBLAS_NUM_THREADS=8
      - OMP_NUM_THREADS=8
      - MKL_NUM_THREADS=8
    ports:
      - "8864:8188"
    volumes:
		# 👇 挂载魔改的 ComfyUI 模型目录 目录，：前面的路径就是本机存放comfyui 模型的路径
      - /opt/ruiying_aigc/aigc-all-in-one/yunjie-models-20250512/models:/opt/ComfyUI/models
        # /mnt/aigc/yunjie-models/ComfyUI/output 表示 comfyui 输出的图片等内容，保存的本机位置。
      - /mnt/aigc/yunjie-models/ComfyUI/output:/opt/ComfyUI/output
      # 👇 挂载魔改的 ComfyUI web extensions 目录
      - /opt/ruiying_aigc/aigc-all-in-one/yunjie-models-20250512/ComfyUI/web/extensions/main.js:/opt/ComfyUI/web/extensions/main.js
        # 👇 挂载魔改的 ComfyUI web 样式 目录
      - /opt/ruiying_aigc/aigc-all-in-one/yunjie-models-20250512/ComfyUI/web/style.css:/opt/ComfyUI/web/style.css
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: all
              capabilities: [gpu]
              
              
```



```yml
 auto-1:
    image: ghcr.io/ai-dock/stable-diffusion-webui:v2-cuda-12.1.1-base-22.04
    container_name: sd-gpu2
    restart: unless-stopped
    security_opt:
      - seccomp:unconfined
    environment:
      - CUDA_VISIBLE_DEVICES=2
      - WEBUI_PORT=7860
      - WEB_ENABLE_AUTH=false
      - OPENBLAS_NUM_THREADS=8
      - OMP_NUM_THREADS=8
      - MKL_NUM_THREADS=8
      - WEBUI_FLAGS=--api --skip-version-check --enable-insecure-extension-access
      - SYNCTHING_ENABLED=false
      - HF_ENDPOINT=https://hf-mirror.com
    ports:
      - "7860:7860"
    volumes:
        # 👇 挂载魔改的 sd 模型保存在本机的目录
      - /opt/ruiying_aigc/sd-service/models:/opt/stable-diffusion-webui/models
        # 👇 挂载魔改的 sd 输出的图片保存在本机的目录
      - /mnt/aigc/stable-diffusion-webui/outputs:/opt/stable-diffusion-webui/outputs
      # 👇 挂载魔改的 sd-webui-dothack 插件目录
      - /opt/ruiying_aigc/sd-service/stable-diffusion-webui/extensions/sd-webui-dothack:/opt/stable-diffusion-webui/extensions/sd-webui-dothack
      - /opt/ruiying_aigc/sd-service/stable-diffusion-webui/extensions/adetailer:/opt/stable-diffusion-webui/extensions/adetailer
      - /opt/ruiying_aigc/sd-service/stable-diffusion-webui/extensions/sd-webui-animatediff:/opt/stable-diffusion-webui/extensions/sd-webui-animatediff
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: all
              capabilities: [gpu]


```

- 启动 sd 和 comfyui。在 aigc-docker 文件夹下，运行命令 docker-compose up -d 即可。
