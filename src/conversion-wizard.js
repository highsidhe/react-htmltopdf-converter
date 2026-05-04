import './conversion-wizard.css';

import * as React from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import html2pdf from 'html2pdf.js';

// Material UI
import Box from '@mui/material/Box';
import Stepper  from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Button from '@mui/material/Button';
import Typography  from '@mui/material/Typography';
import CloudIcon from '@mui/icons-material/Cloud'

const stepLabels = ['Upload .html File', 'View and Download PDF']

export default function ConversionWizard() {
    const [activeStep, setActiveStep] = React.useState(0);
    const [skipped, setSkipped] = React.useState(new Set());
		const [selectedFile, setSelectedFile] = React.useState(null);
		const [htmlFile, setHtmlFile] = React.useState('');
		const [pdfFile, setPdfFile] = React.useState('');
	const iframeRef = React.useRef(null);

		/**
		 * Stepper Functions
		 */
    
    const isStepSkipped = (step) => {
        return skipped.has(step)
    }

    const handleNext = () => {
        let newSkipped = skipped;
        if(isStepSkipped(activeStep)) {
            newSkipped = new Set(newSkipped.values())
            newSkipped.delete(activeStep)
        }

        setActiveStep((prevActiveStep) => prevActiveStep + 1);
        setSkipped(newSkipped);
    }

    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    }

    const handleSkip = () => {
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
        setSkipped((prevSkipped) => {
            const newSkipped = new Set(prevSkipped.values());
            newSkipped.add(activeStep);
            return newSkipped;
        })
    }

    const handleReset = () => {
        setActiveStep(0);
    }

		/**
		 * Form Upload Functions
		 */		
		const onFileChange = (event) => {
			setSelectedFile(event.target.files[0]);
		}

		const fileData = () => {
			if(selectedFile) {
				console.log(selectedFile)
				return (
					<div>
						<h2>File Details</h2>
						<p>File Name: {selectedFile.name}</p>
						<p>File Type: {selectedFile.type}</p>
						<p>File Size: {selectedFile.size}</p>
						<p>Last Modified: {selectedFile.lastModifiedDate.toDateString()}</p>
					</div>
				)
			}
		}

		const readFileContents = () => {
			const reader = new FileReader();
			reader.onload = (event) => {
				setHtmlFile(reader.result);
				handleNext();
			};
			
			reader.readAsText(selectedFile);
		}

		const htmlToPDF = async () => {
			const iframeBody = iframeRef.current.contentDocument.body;
			try {
				html2pdf().from(iframeBody).set({
						html2canvas: { useCORS: true, windowWidth: 800 },
						jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
						pagebreak: { mode: ["css", "avoid-all"], before: ".html2pdf__page-break" }

				}).toContainer().save();
			} catch (error) {
				console.log(error)
			}
		}

    return (
      <Box>
        <Stepper activeStep={activeStep}>
					{
						stepLabels.map((label, index) => {
							const stepProps = {};
							const labelProps = {};

							if(isStepSkipped(index)) {
								stepProps.completed = false;
							}

							return (
								<Step key={label} {...stepProps}>
									<StepLabel {...labelProps}>{label}</StepLabel>
								</Step>
							)
						})
					}

        </Stepper>
				<Box>
					{/* step 1: upload file */}
					{ 
						activeStep === 0 &&
						<>
							<input type="file" onChange={onFileChange} />
							{fileData()}				
          
					<Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
							<button component="label" startIcon={<CloudIcon />} onClick={readFileContents}>Upload .html File</button>
          </Box>
						</>
					}
					{/* step 2: display file */}
					{
						activeStep === 1 &&
						<>
							<iframe ref={iframeRef} srcDoc={htmlFile}></iframe>
							<Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
									<button startIcon={<CloudIcon />} onClick={handleBack}>Back</button>
									<button startIcon={<CloudIcon />} onClick={htmlToPDF}>Download as PDF</button>
							</Box>

						</>
					}


					{/* add the buttons */}
				</Box>
      </Box>
    )

}