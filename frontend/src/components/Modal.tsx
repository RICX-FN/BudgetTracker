import type { ReactNode } from "react";
import "../styles/Modal.css";

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
}

export const Modal = ({ isOpen, onClose, title, children }: ModalProps) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>{title}</h2>
                    <button
                        onClick={onClose}
                        className="modal-close-btn"
                    >
                        ×
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
};
