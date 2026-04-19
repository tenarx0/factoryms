import Modal from './Modal.jsx'

export default function ConfirmDialog({ message, onConfirm, onCancel, danger = true }) {
  return (
    <Modal title="تأكيد العملية" onClose={onCancel} size="sm">
      <p className="text-muted text-sm mb-5 leading-relaxed">{message}</p>
      <div className="flex gap-3">
        <button
          onClick={onConfirm}
          className={`flex-1 h-10 rounded-xl text-sm font-semibold transition-colors ${
            danger
              ? 'bg-red-600 hover:bg-red-700 text-white'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}
        >
          تأكيد
        </button>
        <button
          onClick={onCancel}
          className="flex-1 h-10 rounded-xl text-sm font-semibold bg-border hover:bg-border/70 text-white transition-colors"
        >
          إلغاء
        </button>
      </div>
    </Modal>
  )
}
