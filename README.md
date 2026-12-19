# TeamUp 大学生竞赛组队平台

TeamUp 是一个基于 Java Servlet 和 JSP 的课程项目。学生可以浏览示例赛事、寻找队友、创建队伍和申请入队，队长可以审核申请。

## 功能

- 赛事广场支持关键词搜索和分类筛选，选择赛事后可在组队大厅按赛事找队伍。
- 组队大厅支持按队名、赛事和队长搜索。注册登录后可以创建队伍、申请加入并查看审核状态。
- 页面使用原生 JavaScript、CSS 和 SVG 实现互动插画与卡片动效，适配手机和桌面，支持系统减少动态效果设置。

## 本地运行

准备 JDK 17、Maven 3 和带 Compose 的 Docker。在项目根目录运行以下命令。

```sh
mvn package
docker compose up -d --build
```

打开 [赛事广场](http://127.0.0.1:14696/teamup/home) 或 [组队大厅](http://127.0.0.1:14696/teamup/app)。首次使用请自行注册，使用两个账号可以分别体验申请和审核流程。

示例赛事来自 CompetitionService。新环境中的用户、队伍和申请保存在本机 Docker 命名卷 teamup-course-data 中，仓库不包含本地数据库。使用 `docker compose down` 停止服务并保留数据。

也可以将 `target/teamup.war` 部署到 Tomcat 9 的 webapps 目录，访问 `/teamup/`。
