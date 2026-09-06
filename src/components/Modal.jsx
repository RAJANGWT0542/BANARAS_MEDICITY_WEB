import React from "react";
import { X } from "lucide-react";

const Modal = ({
    isOpen,
    onClose,
    title,
    children,
    subtitle = null,
    maxWidth = "max-w-4xl",
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4">

            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm "
                onClick={onClose}
            />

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
                <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-gray-200 bg-white shrink-0">

                    <div>
                        <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                            {title}
                        </h2>

                        {subtitle && (
                            <p className="text-xs text-gray-500 mt-0.5">
                                {subtitle}
                            </p>
                        )}
                    </div>

                    {/* Close Button */}
                    <button
                        type="button"
                        onClick={onClose}
                        className="
                        pointer
                            w-9
                            h-9
                            flex
                            items-center
                            justify-center
                            rounded-full
                            text-gray-500
                            hover:text-gray-700
                            hover:bg-gray-100
                            transition
                        "
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-4 sm:p-6 overflow-y-auto flex-1">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Modal;