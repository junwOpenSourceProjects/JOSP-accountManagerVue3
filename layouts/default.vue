<template>
  <div class="layout">
    <header class="header">
      <div class="container flex items-center justify-between">
        <NuxtLink to="/user" class="logo-link">
          <h1 class="logo font-display">账户管理</h1>
        </NuxtLink>
        <nav class="nav">
          <UBadge variant="subtle" color="primary">用户管理</UBadge>
        </nav>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <slot />
      </div>
    </main>

    <footer class="footer">
      <div class="container">
        <p class="text-muted">© 2024 账户管理系统</p>
      </div>
    </footer>

    <UModal
      :open="confirmState.open"
      :title="confirmState.title"
      @update:open="(v: boolean) => { if (!v) cancel() }"
    >
      <template #body>
        <p class="confirm-message">{{ confirmState.message }}</p>
      </template>
      <template #footer>
        <div class="confirm-footer">
          <UButton variant="soft" color="neutral" data-testid="confirm-cancel" @click="cancel">取消</UButton>
          <UButton color="primary" data-testid="confirm-ok" @click="accept">确定</UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
const { state: confirmState, accept, cancel } = useConfirm()
</script>

<style scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background-color: var(--color-bg);
  border-bottom: 1px solid var(--color-border-light);
  padding: 16px 0;
  position: sticky;
  top: 0;
  z-index: 100;
}

.logo-link {
  text-decoration: none;
  color: inherit;
}

.logo {
  font-size: 24px;
  font-weight: 600;
  color: var(--color-text);
}

.main {
  flex: 1;
  padding: 32px 0;
}

.footer {
  background-color: var(--color-bg-dark);
  color: rgba(255, 255, 255, 0.8);
  padding: 24px 0;
  margin-top: auto;
}

.footer p {
  font-size: 14px;
}

.confirm-message {
  font-size: 15px;
  color: var(--color-text);
  line-height: 1.6;
}

.confirm-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  width: 100%;
}
</style>
