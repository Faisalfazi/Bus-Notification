import { toast } from "react-toastify";

export function showArrivalToast(studentName, mins) {
  toast.info(
    <div>
      <strong>Bus arriving</strong>
      <div>
        Bus is {Math.max(0, Math.round(mins))} min away from <strong>{studentName}</strong>
      </div>
    </div>,
    { autoClose: 6000 }
  );
}

export function showInfoToast(msg) {
  toast.success(msg, { autoClose: 4500 });
}
