import React from 'react';
import { X } from 'lucide-react';

const Modal = ({ isOpen, onClose, title, children, subtitle = null, maxWidth = 'max-w-4xl' }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm " onClick={onClose} />

      {/* Modal */}
      <div
        className={`
                    relative
                    z-10
                    w-full
                    ${maxWidth}
                    bg-white
                    rounded-2xl
                    shadow-2xl
                    overflow-hidden
                    max-h-[95vh]
                    flex
                    flex-col
                `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center bg-[#042E41] w-full justify-between px-5 sm:px-6 py-4  shrink-0">
          <div className="flex flex-col text-gray-50">
            <h2 className="text-lg sm:text-xl font-bold">{title}</h2>

            {subtitle && <p className="text-xs !text-white">{subtitle}</p>}
          </div>

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="
                        border border-gray-600
                        pointer
                            w-9
                            h-9
                            flex
                            items-center
                            justify-center
                            rounded-full
                            text-gray-100
                            hover:text-gray-50
                            hover:bg-gray-600
                            transition
                        "
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 scrollbar-hide ">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
