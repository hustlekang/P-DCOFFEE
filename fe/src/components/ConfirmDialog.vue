<template>
    <transition name="fade">
      <div v-if="visible" class="modal-overlay" @click.self="cancel">
        <div class="modal-content" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabindex="-1">
          <h3 id="dialog-title">{{ title }}</h3>
          <p v-html="message"></p>
          <div class="modal-buttons">
            <button @click="cancel" ref="cancelBtn">취소</button>
            <button @click="confirm" class="confirm-btn" ref="confirmBtn">확인</button>
          </div>
        </div>
      </div>
    </transition>
  </template>
  
  <script setup>
  import { defineEmits, onMounted, ref, watch } from 'vue';
  
  const props = defineProps({
    title: { type: String, required: true },
    message: { type: String, required: true },
    visible: { type: Boolean, required: true },
  });
  
  const emit = defineEmits(['confirm', 'cancel']);
  
  const cancelBtn = ref(null);
  const confirmBtn = ref(null);
  
  function cancel() {
    emit('cancel');
  }
  
  function confirm() {
    emit('confirm');
  }
  
  // ESC 키로 닫기 핸들러
  function onEscKey(e) {
    if (e.key === 'Escape') cancel();
  }
  
  onMounted(() => {
    if (props.visible) {
      document.addEventListener('keydown', onEscKey);
    }
  });
  
  watch(() => props.visible, (newVal) => {
    if (newVal) {
      document.addEventListener('keydown', onEscKey);
      confirmBtn.value?.focus();
      document.body.style.overflow = 'hidden';
    } else {
      document.removeEventListener('keydown', onEscKey);
      document.body.style.overflow = '';
    }
  });
  </script>
  
  <style scoped>
  /* 모달 배경과 내용 - 기존 스타일 유지 */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background-color: rgba(0,0,0,0.4);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 99999;
  }
  .modal-content {
    background: white;
    border-radius: 12px;
    padding: 2rem 2.5rem;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    max-width: 360px;
    width: 90%;
    outline: none;
  }
  .modal-buttons {
    margin-top: 1.5rem;
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
  }
  button {
    padding: 0.7rem 1.4rem;
    border-radius: 7px;
    font-weight: 600;
    border: none;
    cursor: pointer;
    transition: background-color 0.2s;
  }
  button:hover {
    opacity: 0.9;
  }
  .confirm-btn {
    background-color: #e94e77;
    color: white;
  }
  .confirm-btn:hover {
    background-color: #d43e65;
  }
  button:first-child {
    background-color: #ddd;
    color: #333;
  }
  button:first-child:hover {
    background-color: #bbb;
  }
  
  /* --- 애니메이션 스타일 (페이드 인/아웃) --- */
  .fade-enter-active, .fade-leave-active {
    transition: opacity 0.3s ease;
  }
  .fade-enter-from, .fade-leave-to {
    opacity: 0;
  }
  .fade-enter-to, .fade-leave-from {
    opacity: 1;
  }
  </style>
  