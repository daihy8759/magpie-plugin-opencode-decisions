<img src="assets/icon.svg" width="64" height="64" alt="">

# magpie-plugin-opencode-decisions

在 Magpie 中使用 OpenCode Zen 的原生 System One 决策模型 **Jev 1.13 Free**。模型 ID 是 `opencode-zen-free-decisions/jev-1.13-free`，可用作路由组的分类器，不会出现在聊天模型列表里。插件只转发这个免费模型的请求，不会回退到付费模型。

## 安装与启用

需要支持 [Decision Plugin API](https://github.com/yetone/magpie/blob/main/docs/subsystems/provider-plugins.md#a-plugins-decision-api) 的 Magpie。发布到 GitHub 后，可直接安装：

```sh
magpie plugin add github:daihy8759/magpie-plugin-opencode-decisions
magpie plugin login opencode-zen-free-decisions
```

从本地仓库安装时，在仓库根目录运行 `magpie plugin add .`，然后执行上面的登录命令。

登录只启用 OpenCode 的公开凭据 `public`，不需要个人 API Key。如果 Magpie 仍要求输入密钥，填 `public`。

编辑现有聊天路由组，启用按意图分类的规则或自动推理等级，再将 **Intent told by**（分类器）选为 **Jev 1.13 Free**。如果路由组已启用这些功能，也可以通过 CLI 更换分类器（把 `my-group` 换成路由组 ID）：

```sh
magpie group set my-group classifier=opencode-zen-free-decisions/jev-1.13-free
```

如果是添加第一条意图规则，请在创建规则时指定分类器，并把 `my-provider/my-model` 换成组内要命中的聊天模型：

```sh
magpie group rule add my-group use=my-provider/my-model 'intent=用户要求退款' \
  classifier=opencode-zen-free-decisions/jev-1.13-free
```

## 直接调用

在 Magpie 网关运行时，可用以下请求验证（若网关地址不同，请替换示例地址）：

```sh
curl --fail-with-body http://127.0.0.1:3425/v1/systemone \
  -H 'Authorization: Bearer magpie' \
  -H 'Content-Type: application/json' \
  --data '{"model":"opencode-zen-free-decisions/jev-1.13-free","state":"你好！","questions":{"greeting":{"type":"noul","instructions":"Is this a greeting?"}}}'
```

`state` 和 `questions` 会发送到 OpenCode 的 [System One API](https://opencode.ai/docs/console/api/inference/#system-one)。模型限时免费，可用性和速率限制以 [OpenCode 官方说明](https://opencode.ai/docs/console/models/)为准。
