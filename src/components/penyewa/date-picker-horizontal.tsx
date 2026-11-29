import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { format, addDays } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  daysToShow?: number;
}

export function DatePickerHorizontal({ selectedDate, onSelectDate, daysToShow = 30 }: DatePickerProps) {
  const nextDays = Array.from({ length: daysToShow }, (_, i) => addDays(new Date(), i));

  return (
    <ScrollArea className="w-full whitespace-nowrap pb-4">
      <div className="flex w-max space-x-3">
        {nextDays.map((date) => {
          const dateStr = date.toISOString().split("T")[0];
          const isSelected = selectedDate === dateStr;
          
          return (
            <button
              key={dateStr}
              onClick={() => onSelectDate(dateStr)}
              className={cn(
                "flex flex-col items-center justify-center p-3 rounded-2xl border-2 min-w-20 transition-all duration-200",
                isSelected 
                  ? "border-primary bg-primary text-primary-foreground shadow-md" 
                  : "border-muted hover:border-primary/40 bg-card text-card-foreground"
              )}
            >
              <span className="text-xs font-medium uppercase">{format(date, "EEE", { locale: localeId })}</span>
              <span className="text-2xl font-bold my-1">{format(date, "d")}</span>
              <span className="text-xs uppercase">{format(date, "MMM", { locale: localeId })}</span>
            </button>
          );
        })}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}