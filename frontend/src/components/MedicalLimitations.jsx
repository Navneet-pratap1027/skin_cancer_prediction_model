import React from "react";
import { BookOpenText, AlertOctagon, Microscope } from "lucide-react";

export default function MedicalLimitations() {
  return (
    <section
      id="limitations"
      className="bg-[#F5F0E6] border-y border-[#E0A96D]/30"
      data-testid="medical-limitations"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white text-xs text-[#8C6B4A] mb-5">
              <AlertOctagon size={12} /> Important
            </div>
            <h2 className="font-heading text-3xl font-bold text-[#1A2421] leading-tight">
              Medical limitations<br />you should know
            </h2>
            <p className="text-[#5C6B64] mt-4 leading-relaxed text-sm">
              DermaSight is an educational tool, not a medical device. It is
              <em> not</em> a substitute for clinical examination, biopsy, or
              the judgement of a qualified dermatologist.
            </p>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <Limitation
              icon={Microscope}
              title="Trained on dermoscopic images"
              body="The HAM10000 reference taxonomy was built from dermoscopic photographs, not casual phone snapshots. Lighting, angle, polarisation and magnification heavily influence the visual cues an AI can read."
            />
            <Limitation
              icon={AlertOctagon}
              title="No biopsy substitute"
              body="Definitive diagnosis of any skin lesion — particularly melanoma, BCC and SCC — requires histopathology. A confident-looking AI prediction does not change this. Always seek a clinician for evaluation of any suspicious or evolving lesion."
            />
            <Limitation
              icon={BookOpenText}
              title="Class imbalance & demographic skew"
              body="HAM10000 is dominated by melanocytic nevi (≈67%) and skews toward lighter skin types. Performance on under-represented classes (e.g., dermatofibroma, vascular lesions) and on darker skin phototypes can be materially lower."
            />
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#E0A96D]/30">
          <p className="overline text-[#8C6B4A]">Citation</p>
          <p
            className="font-mono text-xs leading-relaxed text-[#1A2421] mt-2 max-w-4xl"
            data-testid="ham10000-citation"
          >
            Tschandl, P., Rosendahl, C. &amp; Kittler, H. <em>The HAM10000
            dataset, a large collection of multi-source dermatoscopic images of
            common pigmented skin lesions.</em> Sci. Data 5, 180161 (2018).
            <br />
            DOI:&nbsp;
            <a
              href="https://doi.org/10.1038/sdata.2018.161"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[#4A5D4E]"
            >
              10.1038/sdata.2018.161
            </a>
          </p>
          <p className="text-xs text-[#5C6B64] mt-3 max-w-4xl">
            ABCDE rule: Friedman, R.J. <em>et&nbsp;al.</em> CA Cancer J. Clin.
            (1985). · 7-point checklist: Argenziano, G. <em>et&nbsp;al.</em>{" "}
            Arch. Dermatol. (1998).
          </p>
        </div>
      </div>
    </section>
  );
}

function Limitation({ icon: Icon, title, body }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-[#E0A96D]/25">
      <div className="flex items-start gap-3">
        <div className="shrink-0 w-9 h-9 rounded-xl bg-[#F5F0E6] flex items-center justify-center">
          <Icon size={16} className="text-[#8C6B4A]" />
        </div>
        <div>
          <p className="font-heading font-semibold text-[#1A2421]">{title}</p>
          <p className="text-sm text-[#5C6B64] mt-1.5 leading-relaxed">{body}</p>
        </div>
      </div>
    </div>
  );
}
