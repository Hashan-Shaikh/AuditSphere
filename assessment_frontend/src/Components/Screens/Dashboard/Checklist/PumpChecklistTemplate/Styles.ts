// @ts-nocheck
import { makeStyles } from "@mui/styles";

const useStyles = makeStyles({
    modal: {
        position: 'absolute' as 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        bgcolor: 'background.paper',
        boxShadow: 24,
    },
    questionCard: {
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)', // Subtle shadow
        transition: 'box-shadow 0.1s ease-in-out', // Smooth transition
        '&:hover': {
            // color: 'white',
            // boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)', // Highlight on hover
            backgroundColor: 'rgba(245, 245, 245, 0.5)',
            transition: '0.2s ease-in-out'
        },
    },
    tableDiv: {
        backgroundColor: 'white',
        border: "1px solid black",
        verticalAlign: 'middle',
    },
    emptyCell: {
        minHeight: '2rem !important', /* Set a minimum height for all cells */
        padding: '1rem !important', /* Optional: Add padding for spacing */
    },
    headerText :{
        fontWeight: 'bold !important',
    },
    tableHeader: {
        backgroundColor: 'rgba(150, 150, 150, 0.5)',
    },
    stickyHeader: {
        position: 'sticky',
        top: '70',
    },
    textBox: {
        '& .MuiOutlinedInput-root': {
            border: 'none',
            '&.Mui-focused': {
                border: 'none',
            },
            '&:hover': {
                border: 'none',
            },
            '& .MuiOutlinedInput-notchedOutline': {
                border: 'none',
            },
        },
    },
    numberBox: {
        '& input[type=number]': {
            MozAppearance: 'textfield', // Firefox
        },
        '& input[type=number]::-webkit-inner-spin-button, & input[type=number]::-webkit-outer-spin-button': {
            WebkitAppearance: 'none',
            margin: 0,
        },
    },
    tableContainer: {
        maxWidth: '92vw',
        maxHeight: '70vh',
        overflowX: 'auto',
        overflowY: 'auto',
    },
});

export { useStyles }
