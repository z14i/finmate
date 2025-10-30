interface TableCellProps {
  value: string | number
  type: "input" | "output" | "result" | "main-result"
}

export function TableCell({ value, type }: TableCellProps) {

  // Get background color based on type
  const getBackgroundColor = () => {
    switch (type) {
      case "main-result":
        return "bg-[#CEEDEB] text-[#02211F] font-bold" // Light teal for main results
      case "result":
        return "text-[#155E75]" // Light blue for results
      case "output":
        return "bg-[#f8f9fa]" // Light gray for outputs
      case "input":
        return "text-[#0AA49D]" // Teal for inputs
      default:
        return "bg-white" // White for inputs
    }
  }

  return (
    <td 
      className={`
        px-6 py-3 
        text-right 
        text-[16px] 
        leading-[20px] 
        whitespace-pre
        ${getBackgroundColor()}
      `}
    >
      {value}
    </td>
  )
}
   