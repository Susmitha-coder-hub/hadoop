import { CheckCircle2, Circle } from "lucide-react";

const steps = ["Pending", "Approved", "Packed", "Dispatched", "Delivered"];

export default function OrderTimeline({ status }) {
  const activeIndex = status === "Cancelled" ? -1 : steps.indexOf(status);

  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <h3 className="text-sm font-bold uppercase tracking-normal text-textSecondary">Workflow Status</h3>
      <div className="mt-4 space-y-3">
        {steps.map((step, index) => {
          const complete = index <= activeIndex;
          return (
            <div key={step} className="flex items-center gap-3">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full ${complete ? "bg-success/10 text-success" : "bg-background text-textSecondary"}`}>
                {complete ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
              </div>
              <div>
                <p className={`text-sm font-bold ${complete ? "text-textPrimary" : "text-textSecondary"}`}>{step}</p>
                <p className="text-xs text-textSecondary">{complete ? "Completed" : "Pending"}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
