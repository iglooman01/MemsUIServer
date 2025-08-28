import { Check, Clock, Lock } from "lucide-react";
import { classNames } from "@/lib/utils";

interface StepperProps {
  currentStep: number;
  completedSteps: boolean[];
}

export default function Stepper({ currentStep, completedSteps }: StepperProps) {
  const steps = [
    { label: "Email Verification", description: "Verify your email address" },
    { label: "Complete Tasks", description: "Finish all required tasks" },
    { label: "Claim Airdrop", description: "Claim your rewards" },
  ];

  return (
    <div className="mb-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isActive = currentStep === stepNumber;
          const isCompleted = completedSteps[index];
          
          return (
            <div
              key={step.label}
              className={classNames(
                "rounded-2xl border p-4 text-center transition-colors",
                isCompleted
                  ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                  : isActive
                  ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-200"
                  : "border-white/10 bg-white/5 text-white/70"
              )}
              data-testid={`step-${stepNumber}`}
            >
              <div className="text-xs uppercase tracking-wide mb-1">
                Step {stepNumber}
              </div>
              <div className="font-semibold">{step.label}</div>
              <div className="mt-2 text-xs opacity-80">
                {isCompleted ? "Completed" : isActive ? "In Progress" : "Pending"}
              </div>
              <div className="mt-2">
                {isCompleted ? (
                  <Check className="w-6 h-6 mx-auto text-emerald-400" />
                ) : isActive ? (
                  <div className="w-6 h-6 mx-auto rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
                ) : (
                  <Lock className="w-6 h-6 mx-auto text-white/40" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
