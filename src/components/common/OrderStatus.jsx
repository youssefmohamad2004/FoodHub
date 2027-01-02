import React from "react";

import {
  ClipboardCheck,
  CheckCircle2,
  ChefHat,
  Truck,
  PackageCheck,
  Check,
} from "lucide-react";

export const statuses = [
  "Order Received",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
];

const statusIcons = [
  ClipboardCheck,
  CheckCircle2,
  ChefHat,
  Truck,
  PackageCheck,
];

export default function OrderStatus({ status }) {
  const currentStatus = Number(status);

  return (
    <div className="tracking-status-list">

      {statuses.map((label, index) => {
        const Icon = statusIcons[index];

        const completed = index < currentStatus;
        const current = index === currentStatus;

        return (
          <div
            key={label}
            aria-current={current ? "step" : undefined}
            className={
              "tracking-step " +
              (completed ? "completed" : "") +
              (current ? "current" : "")
            }
          >

            <div className="tracking-step-icon">
              {completed ? (
                <Check size={23} />
              ) : (
                <Icon size={23} />
              )}
            </div>

            <strong>{label}</strong>

            <small>
              {completed
                ? "Completed"
                : current
                ? "Current Status"
                : "Pending"}
            </small>

          </div>
        );
      })}

    </div>
  );
}