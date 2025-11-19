import { Heart, ExternalLink } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 mt-16">
      <div className="container mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Heart className="h-4 w-4 text-medical-danger" />
            <span>
              Dataset: Indian Liver Patient Records, 2022. Built for Academic Research Project.
            </span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <a 
              href="https://doi.org/10.1016/j.dib.2017.06.041" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              <ExternalLink className="h-3 w-3" />
              Research Paper
            </a>
            <span>583 Patient Records</span>
            <span>9 Biomarkers</span>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-border/20 text-center text-xs text-muted-foreground">
          <p>
            <strong>Medical Disclaimer:</strong> This tool is for educational and research purposes only. 
            Not intended for clinical diagnosis or treatment decisions. Always consult qualified healthcare professionals.
          </p>
        </div>
      </div>
    </footer>
  );
}