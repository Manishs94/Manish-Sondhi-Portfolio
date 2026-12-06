import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BreadcrumbNav from '@/components/BreadcrumbNav';
import { SEOHead } from '@/components/SEOHead';
import CaseStudyPageLayout from '@/components/CaseStudyPageLayout';
import ImagePlaceholder from '@/components/ImagePlaceholder';
import { caseStudies } from '@/utils/data/caseStudies';

const project = caseStudies.find((p) => p.id === 24)!;

// Exports from the "Natural Language Fleet Component - AI" frames (LOS page) under
// /case-studies/ai-rule-screens/. The exit warning and the saved state are cropped to
// the dialog and the toast.
const img = {
  loanRecord: 'ai-rule-screens/01-fleet-loan-record.png',
  modal: 'ai-rule-screens/02-ai-rule-modal.png',
  generated: 'ai-rule-screens/03-generated-rule.png',
  exitWarning: 'ai-rule-screens/04-exit-warning.png',
  deleteConfirm: 'ai-rule-screens/05-delete-confirmation.png',
  saved: 'ai-rule-screens/06-saved-success.png',
};

const Strong: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="font-semibold text-portfolio-text-dark">{children}</span>
);

const Quote: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="font-medium text-portfolio-text-dark">"{children}"</span>
);

const columns = [
  'Asset Type',
  'Advance Rate',
  'Valuation',
  'Maximum Advance',
  'Minimum Advance',
  'Eligibility Rules',
  'Actions',
];

const quickExamples = [
  { text: 'New vehicles from 2024-2025 get 100% advance up to $50k based on invoice price', shape: 'A year range and a cap' },
  { text: 'Used cars max 5 years old with under 100k miles get 80% of NADA retail value, minimum $3k, maximum $40k', shape: 'Age and mileage limits' },
  { text: 'Commercial trucks require CDL documentation and get 90% advance on wholesale value', shape: 'A documentation requirement' },
  { text: 'Luxury vehicles over $75k need additional appraisal and 70% advance rate', shape: 'An appraisal requirement' },
];

const keyDecisions = [
  {
    title: 'One Output Shape, Two Ways In',
    body: 'The Problem: a second input method usually means a second data model, and then the loan has two kinds of rules that behave differently.\n\nThe Decision: the AI result uses exactly the columns of the manual table, and saved rows land in that table as ordinary rows. Whoever reads the loan later cannot tell, and does not need to tell, how a row got there. The manual path stays beside the AI button rather than being replaced by it.',
    image: img.loanRecord,
  },
  {
    title: 'Show the Interpretation as Structure, Not Prose',
    body: 'The Problem: a model\'s reading of "80% of NADA retail value, minimum $3k, maximum $40k" is only trustworthy if the officer can compare it with what they meant.\n\nThe Decision: the result is not a confirmation message. It is a table of the fields that will actually be stored (rate, valuation, maximum, minimum, eligibility), so the check is "do these numbers match my sentence," and the person decides by saving or discarding.',
    image: img.generated,
  },
  {
    title: 'Examples That Teach What the Tool Understands',
    body: 'The four Quick Examples are not decoration. Each one demonstrates a different shape of rule (a cap, an age and mileage limit, a documentation requirement, an appraisal requirement), which tells the user how much the tool is expected to parse. The placeholder repeats the first example inside the field.',
    image: img.modal,
  },
  {
    title: 'Confirm the Exits, Not the Happy Path',
    body: 'The modal asks for confirmation on the two ways to lose work, leaving with unsaved rows and deleting a generated row, and gives a plain success message on save. There is no extra confirmation to slow the common path.',
    image: img.deleteConfirm,
  },
];

const additionalSections = [
  {
    title: 'The System',
    content: (
      <>
        <p className="text-xs text-portfolio-text-light italic mb-6">
          Source: 21 frames in the CYNC Figma file, named "Natural Language Fleet Component - AI"
          (LOS page), plus the surrounding Fleet loan-record screens they sit on. Loan names,
          amounts and rules in the frames are sample data.
        </p>

        <p className="font-semibold text-portfolio-text-dark mb-2">Where it lives</p>
        <p className="text-sm text-portfolio-text-light leading-relaxed mb-4">
          Loan record → <Strong>Fleet</Strong>. The Advance Rules Configuration header carries an{' '}
          <Strong>AI Rule</Strong> button on the right. Below the table are{' '}
          <Quote>Add Advance Rules</Quote> (the manual path, unchanged) and a Curtailment Timeline
          section. The manual table's columns:
        </p>
        <div className="flex flex-wrap gap-2 mb-8">
          {columns.map((c) => (
            <span
              key={c}
              className="text-xs text-portfolio-text-dark bg-portfolio-bg-light rounded-full px-3 py-1"
            >
              {c}
            </span>
          ))}
        </div>

        <p className="font-semibold text-portfolio-text-dark mb-2">The modal</p>
        <ul className="space-y-2 text-sm text-portfolio-text-light leading-relaxed mb-4 list-disc pl-5">
          <li>
            Title <Strong>AI Rule</Strong>, with the line{' '}
            <Quote>
              Describe your advance rules in plain language. Our AI will interpret and structure
              them for you.
            </Quote>
          </li>
          <li>
            A <Strong>Describe Your Rule</Strong> text area whose placeholder is a worked example,
            and a <Strong>Generate Rule</Strong> button.
          </li>
          <li>
            <Strong>Quick Examples</Strong>: four one-line chips that span different rule shapes.
          </li>
          <li>
            Below, a results table with the <Strong>same seven columns</Strong> as the manual table,
            and a delete icon on each row. Rows accumulate as more rules are generated.
          </li>
          <li>
            <Strong>Cancel</Strong> and <Strong>Save</Strong> in the footer. Save looks inactive
            before anything is generated and active once rows exist.
          </li>
        </ul>
        <div className="space-y-2 mb-8">
          {quickExamples.map((ex) => (
            <div
              key={ex.text}
              className="bg-portfolio-bg-light rounded-lg px-4 py-2 sm:flex sm:items-baseline sm:justify-between sm:gap-4"
            >
              <p className="text-sm text-portfolio-text-dark leading-relaxed">"{ex.text}"</p>
              <p className="text-xs text-portfolio-text-light whitespace-nowrap">{ex.shape}</p>
            </div>
          ))}
        </div>

        <p className="font-semibold text-portfolio-text-dark mb-2">The guard rails</p>
        <ul className="space-y-2 text-sm text-portfolio-text-light leading-relaxed list-disc pl-5">
          <li>
            Cancelling with generated rows pending opens a warning:{' '}
            <Quote>You are about to exit without adding the AI Rule. Do you want to continue?</Quote>{' '}
            with No and Yes.
          </li>
          <li>
            Deleting a generated row asks:{' '}
            <Quote>This will delete the AI Rule. Do you want to continue?</Quote>
          </li>
          <li>
            Saving closes the modal with a success message, <Quote>AI Rule successfully saved</Quote>,
            and the rules appear as rows in the Advance Rules Configuration table.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Screens',
    content: (
      <>
        <p className="text-xs text-portfolio-text-light italic mb-6">Values shown are sample data.</p>
        <div className="space-y-8">
          <div>
            <ImagePlaceholder filename={img.loanRecord} caption="Fleet loan record" aspect="video" />
            <p className="text-sm text-portfolio-text-light leading-relaxed mt-3">
              <Strong>Fleet loan record</Strong>: the AI Rule button sits on the Advance Rules
              Configuration header, with the manual Add Advance Rules action below the table.
            </p>
          </div>
          <div>
            <ImagePlaceholder filename={img.modal} caption="AI Rule modal" aspect="video" />
            <p className="text-sm text-portfolio-text-light leading-relaxed mt-3">
              <Strong>AI Rule modal</Strong>: the placeholder example in Describe Your Rule, Generate
              Rule, and the four Quick Examples. Save is shown lighter before anything is generated.
            </p>
          </div>
          <div>
            <ImagePlaceholder filename={img.generated} caption="Generated rule" aspect="video" />
            <p className="text-sm text-portfolio-text-light leading-relaxed mt-3">
              <Strong>Generated rule</Strong>: the result as a row in the same seven columns as the
              manual table (New Vehicle, 100.00%, Invoice Price, $50,000.00, $5,000.00, Model year
              2024-2025), with a delete icon and Save now active.
            </p>
          </div>
          <div>
            <ImagePlaceholder filename={img.deleteConfirm} caption="Delete confirmation" aspect="video" />
            <p className="text-sm text-portfolio-text-light leading-relaxed mt-3">
              <Strong>Delete confirmation</Strong>: removing a generated row asks before it goes.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-6 items-start">
            <div>
              <div className="rounded-2xl overflow-hidden bg-portfolio-bg-light">
                <img src={`/case-studies/${img.exitWarning}`} alt="Exit-without-adding warning" className="w-full h-auto" />
              </div>
              <p className="text-sm text-portfolio-text-light leading-relaxed mt-3">
                <Strong>Exit warning</Strong>: Cancel with generated rows pending.
              </p>
            </div>
            <div>
              <div className="rounded-2xl overflow-hidden bg-portfolio-bg-light">
                <img src={`/case-studies/${img.saved}`} alt="AI Rule successfully saved" className="w-full h-auto" />
              </div>
              <p className="text-sm text-portfolio-text-light leading-relaxed mt-3">
                <Strong>Saved</Strong>: the modal closes with a success message and the rules appear in
                the loan's Advance Rules Configuration table.
              </p>
            </div>
          </div>
        </div>
      </>
    ),
  },
  {
    title: 'What the Frames Do Not Show',
    content: (
      <ul className="space-y-2 text-sm text-portfolio-text-light leading-relaxed list-disc pl-5">
        <li>
          Generated rows cannot be edited in the modal; the only row action is delete. To correct a
          misreading, the officer rewrites the sentence and regenerates, or edits the row after
          saving.
        </li>
        <li>
          There are no error, empty or ambiguity states: no unparseable sentence, no low-confidence
          indication, and no marking of which words became which fields.
        </li>
        <li>There is no check for a generated rule that duplicates an existing row.</li>
        <li>
          Saved rows carry no marker that they came from the AI, and the flow has no Reason for
          Change or Last Edited By.
        </li>
      </ul>
    ),
  },
  {
    title: 'Scope of What\'s Confirmed Here',
    content: (
      <p className="text-sm text-portfolio-text-light leading-relaxed">
        Every label, column, message and state above is read from the frames. This case study does
        not claim the feature shipped, does not claim any model behind it, accuracy, adoption, or
        time saved, and describes no research or testing, because the file contains none of that.
      </p>
    ),
  },
  {
    title: 'Related Work',
    content: (
      <p className="text-sm text-portfolio-text-light leading-relaxed">
        The rules this modal writes belong to a larger system: see{' '}
        <Link to="/work/fleet-financing" className="text-portfolio-accent underline hover:no-underline">
          Fleet Financing — A Configurable Lending-Rules Engine
        </Link>
        .
      </p>
    ),
  },
  {
    title: 'Role',
    content: (
      <p className="text-sm text-portfolio-text-light leading-relaxed">
        Designer of the AI Rule flow shown in the CYNC Figma file: the modal, its states, and its
        placement in the Fleet loan record.
      </p>
    ),
  },
];

const closingReflection = [
  'A reasonable pattern for assisted entry in a regulated workflow: reuse the existing data shape, put the machine\'s interpretation in front of the person in the form that will be stored, require an explicit save, and guard the exits. It is a design for human review of machine output, drawn in frames.',
];

const AiAdvanceRuleCaseStudyPage = () => {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navbar />
      <SEOHead
        title={`${project.title} | Manish Sondhi`}
        description={project.description}
        type="article"
        category={Array.isArray(project.category) ? project.category[0] : project.category}
      />
      <div className="pt-16">
        <div className="section-container">
          <BreadcrumbNav projectTitle={project.title} />
        </div>
        <CaseStudyPageLayout
          eyebrow="Enterprise Loan Origination & Collateral Management"
          title={project.title}
          subtitle={project.subtitle}
          role={project.role}
          company="Cync Software (nCino)"
          heroImage={img.generated}
          overviewText="On a fleet-financing loan, the lender decides how much it will advance against each kind of vehicle: an advance rate, a valuation basis, a minimum and maximum dollar advance, and the eligibility conditions that apply. On the loan record, the Fleet section holds these in an Advance Rules Configuration table that a credit officer fills in row by row. The AI Rule component adds a second way in. The officer opens a modal, describes the rule in plain language, presses Generate Rule, and gets the same table back as structured rows. Nothing becomes part of the loan until the officer reviews those rows and saves."
          problemTitle="Faster, Without Unnoticed Terms"
          problemText="The design question is the one every AI-assisted entry feature faces: how do you let a person move faster without letting a machine's reading of a sentence turn into loan terms unnoticed?"
          keyDecisions={keyDecisions}
          additionalSections={additionalSections}
          closingReflection={closingReflection}
        />
      </div>
      <Footer />
    </div>
  );
};

export default AiAdvanceRuleCaseStudyPage;
