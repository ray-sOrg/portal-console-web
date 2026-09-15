import { Subscription } from "rxjs";
import { useDebounceEffect } from "ahooks";
import userListStore from "./userListContext";
import Table from "./table";
import Toolbar from "./toolbar";
import useUserList from "./useUserList";
import styles from "./index.module.css";

function User() {
  const { keyword, page, total } = userListStore();
  const { fetch } = useUserList();

  useDebounceEffect(
    () => {
      const subscription: Subscription | null = fetch();
      return () => {
        if (subscription) {
          subscription.unsubscribe();
        }
      };
    },
    [page, keyword],
    { leading: true }
  );

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <p>IDENTITY CENTER</p>
          <h1>统一账号</h1>
          <span>账号、登录状态和安全操作均由登录中心统一管理。</span>
        </div>
        <div className={styles.summary}>
          <span>账号总数</span>
          <strong>{total}</strong>
        </div>
      </header>
      <section className={styles.workspace}>
        <Toolbar />
        <Table />
      </section>
    </div>
  );
}

export default User;
