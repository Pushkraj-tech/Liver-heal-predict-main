import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, FileText, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import "jspdf-autotable";

// Extend jsPDF type to include autoTable
declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: any) => void;
  }
}

interface ExportPdfButtonProps {
  patients: any[];
  filters: {
    gender: string;
    dataset: string;
    ageSearch: string;
    idSearch: string;
  };
}

export function ExportPdfButton({ patients, filters }: ExportPdfButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const generatePDF = async () => {
    if (!patients || patients.length === 0) {
      toast({
        title: "No Data to Export",
        description: "Please ensure there are patient records to export.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    
    try {
      const doc = new jsPDF();
      
      // Add header
      doc.setFontSize(20);
      doc.setTextColor(40, 116, 166);
      doc.text("Liver Patient Records Report", 20, 25);
      
      // Add date
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 35);
      
      // Add filter information
      let yPosition = 50;
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text("Applied Filters:", 20, yPosition);
      
      yPosition += 8;
      doc.setFontSize(10);
      if (filters.gender !== "all") {
        doc.text(`• Gender: ${filters.gender}`, 25, yPosition);
        yPosition += 5;
      }
      if (filters.dataset !== "all") {
        const statusText = filters.dataset === "1" ? "Liver Disease" : "No Disease";
        doc.text(`• Disease Status: ${statusText}`, 25, yPosition);
        yPosition += 5;
      }
      if (filters.ageSearch) {
        doc.text(`• Age: ${filters.ageSearch}`, 25, yPosition);
        yPosition += 5;
      }
      if (filters.idSearch) {
        doc.text(`• ID: ${filters.idSearch}`, 25, yPosition);
        yPosition += 5;
      }
      
      // Add statistics
      yPosition += 10;
      const totalRecords = patients.length;
      const diseaseCount = patients.filter((p: any) => p.Dataset === 1).length;
      const healthyCount = patients.filter((p: any) => p.Dataset === 2).length;
      const maleCount = patients.filter((p: any) => p.Gender === "Male").length;
      const femaleCount = patients.filter((p: any) => p.Gender === "Female").length;
      
      doc.setFontSize(12);
      doc.text("Summary Statistics:", 20, yPosition);
      yPosition += 8;
      
      doc.setFontSize(10);
      doc.text(`• Total Records: ${totalRecords}`, 25, yPosition);
      yPosition += 5;
      doc.text(`• Disease Cases: ${diseaseCount}`, 25, yPosition);
      yPosition += 5;
      doc.text(`• Healthy Cases: ${healthyCount}`, 25, yPosition);
      yPosition += 5;
      doc.text(`• Male Patients: ${maleCount}`, 25, yPosition);
      yPosition += 5;
      doc.text(`• Female Patients: ${femaleCount}`, 25, yPosition);
      
      // Add table
      yPosition += 15;
      
      const tableData = patients.map((patient: any) => [
        patient.ID,
        patient.Age,
        patient.Gender,
        patient.Total_Bilirubin?.toFixed(2) || "N/A",
        patient.Direct_Bilirubin?.toFixed(2) || "N/A",
        patient.Alkaline_Phosphotase || "N/A",
        patient.Alamine_Aminotransferase || "N/A",
        patient.Aspartate_Aminotransferase || "N/A",
        patient.Total_Protiens?.toFixed(2) || "N/A",
        patient.Albumin?.toFixed(2) || "N/A",
        patient.Albumin_and_Globulin_Ratio?.toFixed(2) || "N/A",
        patient.Dataset === 1 ? "Disease" : "Healthy",
      ]);
      
      doc.autoTable({
        head: [[
          "ID", 
          "Age", 
          "Gender", 
          "Total Bil.", 
          "Direct Bil.", 
          "Alk. Phos.", 
          "SGPT", 
          "SGOT", 
          "Proteins", 
          "Albumin", 
          "A/G Ratio", 
          "Status"
        ]],
        body: tableData,
        startY: yPosition,
        styles: {
          fontSize: 8,
          cellPadding: 2,
        },
        headStyles: {
          fillColor: [40, 116, 166],
          textColor: 255,
          fontSize: 8,
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245],
        },
        columnStyles: {
          0: { cellWidth: 15 }, // ID
          1: { cellWidth: 15 }, // Age
          2: { cellWidth: 18 }, // Gender
          3: { cellWidth: 18 }, // Total Bil.
          4: { cellWidth: 18 }, // Direct Bil.
          5: { cellWidth: 18 }, // Alk. Phos.
          6: { cellWidth: 15 }, // SGPT
          7: { cellWidth: 15 }, // SGOT
          8: { cellWidth: 18 }, // Proteins
          9: { cellWidth: 15 }, // Albumin
          10: { cellWidth: 18 }, // A/G Ratio
          11: { cellWidth: 18 }, // Status
        },
        margin: { left: 10, right: 10 },
      });
      
      // Add footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(
          `Page ${i} of ${pageCount}`,
          doc.internal.pageSize.getWidth() - 30,
          doc.internal.pageSize.getHeight() - 10
        );
      }
      
      // Save the PDF
      const fileName = `liver-patient-records-${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
      
      toast({
        title: "PDF Generated Successfully",
        description: `Downloaded ${fileName} with ${totalRecords} patient records.`,
      });
      
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast({
        title: "Export Failed",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Button 
      onClick={generatePDF} 
      disabled={isGenerating || !patients || patients.length === 0}
      variant="outline"
      className="gap-2"
    >
      {isGenerating ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Download className="h-4 w-4" />
          Download PDF
        </>
      )}
    </Button>
  );
}