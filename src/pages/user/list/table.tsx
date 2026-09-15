import { useState } from "react";
import {
  Button,
  Dropdown,
  Modal,
  Table,
  Tag,
  Typography,
  notification
} from "antd";
import {
  KeyOutlined,
  LoginOutlined,
  MoreOutlined,
  PauseCircleOutlined,
  PlayCircleOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";
import {
  logoutCentralUserSessions,
  resetCentralUserPassword,
  updateCentralUserStatus
} from "@/api";
import useGlobalStore from "@/store";
import type { MenuProps, TablePaginationConfig, TableProps } from "antd";
import type { User } from "@/types";
import userListStore from "./userListContext";
import useUserList from "./useUserList";
import styles from "./index.module.css";

const roleLabels: Record<string, string> = {
  super_admin: "超级管理员",
  admin: "管理员",
  user: "成员"
};

type TableOnChangeParams = Parameters<
  NonNullable<TablePaginationConfig["onChange"]>
>;

function TableComponent() {
  const { userList, loading, total, page, setPage } = userListStore();
  const currentUser = useGlobalStore(state => state.user);
  const { fetch } = useUserList();
  const [actionKey, setActionKey] = useState<string | null>(null);
  const canManageAccounts = currentUser?.role === "super_admin";

  const finishAction = (message: string) => {
    notification.success({ message });
    setActionKey(null);
    fetch();
  };

  const failAction = (message?: string) => {
    notification.error({ message: message || "操作失败，请稍后重试" });
    setActionKey(null);
  };

  const resetPassword = (user: User) => {
    const key = `password:${user.oidcSubject}`;
    setActionKey(key);
    resetCentralUserPassword({ oidcSubject: user.oidcSubject }).subscribe({
      next: result => {
        setActionKey(null);
        if (result.code !== 200) {
          failAction(result.message);
          return;
        }
        Modal.success({
          title: `${result.data.username} 的临时密码`,
          width: 480,
          content: (
            <div className={styles.passwordResult}>
              <p>请安全地交给用户。该密码仅显示这一次，下次登录必须修改。</p>
              <Typography.Text
                className={styles.temporaryPassword}
                code
                copyable={{ text: result.data.temporaryPassword }}
              >
                {result.data.temporaryPassword}
              </Typography.Text>
            </div>
          )
        });
        fetch();
      },
      error: error => failAction(error?.message)
    });
  };

  const updateStatus = (user: User) => {
    const enabled = !user.enabled;
    setActionKey(`status:${user.oidcSubject}`);
    updateCentralUserStatus({ oidcSubject: user.oidcSubject, enabled }).subscribe({
      next: result =>
        result.code === 200 ? finishAction(result.message) : failAction(result.message),
      error: error => failAction(error?.message)
    });
  };

  const logoutSessions = (user: User) => {
    setActionKey(`sessions:${user.oidcSubject}`);
    logoutCentralUserSessions({ oidcSubject: user.oidcSubject }).subscribe({
      next: result =>
        result.code === 200 ? finishAction(result.message) : failAction(result.message),
      error: error => failAction(error?.message)
    });
  };

  const accountMenu = (user: User): MenuProps => ({
    items: [
      { key: "password", icon: <KeyOutlined />, label: "重置密码" },
      { key: "sessions", icon: <LoginOutlined />, label: "注销全部会话" },
      { type: "divider" },
      {
        key: "status",
        danger: user.enabled,
        icon: user.enabled ? <PauseCircleOutlined /> : <PlayCircleOutlined />,
        label: user.enabled ? "停用账号" : "启用账号"
      }
    ],
    onClick: ({ key }) => {
      if (key === "password") {
        Modal.confirm({
          title: `重置 ${user.username} 的密码？`,
          content: "将生成临时密码，并注销该账号的现有会话。",
          okText: "确认重置",
          cancelText: "取消",
          onOk: () => resetPassword(user)
        });
      } else if (key === "sessions") {
        Modal.confirm({
          title: `注销 ${user.username} 的全部会话？`,
          okText: "确认注销",
          cancelText: "取消",
          onOk: () => logoutSessions(user)
        });
      } else if (key === "status") {
        Modal.confirm({
          title: `${user.enabled ? "停用" : "启用"} ${user.username}？`,
          content: user.enabled ? "停用后该账号将无法登录。" : undefined,
          okText: "确定",
          cancelText: "取消",
          onOk: () => updateStatus(user)
        });
      }
    }
  });

  const columns: TableProps<User>["columns"] = [
      {
        title: "账号",
        key: "identity",
        width: 210,
        render: (_, user) => (
          <div className={styles.identity}>
            <span className={styles.avatar}>
              {user.username.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <strong>{user.displayName || user.username}</strong>
              <span>@{user.username}</span>
            </div>
          </div>
        )
      },
      {
        title: "账号状态",
        dataIndex: "enabled",
        key: "enabled",
        width: 110,
        responsive: ["sm"],
        render: enabled => (
          <Tag color={enabled ? "success" : "default"}>
            {enabled ? "已启用" : "已停用"}
          </Tag>
        )
      },
      {
        title: "Console 权限",
        dataIndex: "role",
        key: "role",
        width: 130,
        responsive: ["md"],
        render: role =>
          role ? (
            <Tag>{roleLabels[role] || role}</Tag>
          ) : (
            <span className={styles.muted}>未接入</span>
          )
      },
      {
        title: "安全状态",
        key: "security",
        width: 180,
        responsive: ["lg"],
        render: (_, user) => (
          <div className={styles.securityState}>
            <span>{user.emailVerified ? "邮箱已验证" : "邮箱未验证"}</span>
            {user.requiredActions.length > 0 ? (
              <span>待完成：{user.requiredActions.join("、")}</span>
            ) : null}
          </div>
        )
      },
      {
        title: "创建时间",
        dataIndex: "create_time",
        key: "create_time",
        width: 170,
        responsive: ["lg"],
        render: value =>
          value ? dayjs(value).format("YYYY-MM-DD HH:mm") : "—"
      },
      {
        title: "操作",
        key: "actions",
        width: 100,
        render: (_, user) =>
          canManageAccounts ? (
            <Dropdown menu={accountMenu(user)} trigger={["click"]}>
              <Button
                icon={<MoreOutlined />}
                loading={actionKey?.endsWith(user.oidcSubject)}
              >
                管理
              </Button>
            </Dropdown>
          ) : (
            <span className={styles.muted}>仅超级管理员可操作</span>
          )
      }
    ];

  const handleChangePage: (...args: TableOnChangeParams) => void = (
    pageNumber,
    pageSize
  ) => setPage({ pageNumber, pageSize });

  return (
    <Table
      rowKey="oidcSubject"
      loading={loading}
      columns={columns}
      dataSource={userList}
      pagination={{
        current: page.pageNumber,
        pageSize: page.pageSize,
        size: "small",
        total,
        showTotal: value => `共 ${value} 个账号`,
        onChange: handleChangePage
      }}
    />
  );
}

export default TableComponent;
