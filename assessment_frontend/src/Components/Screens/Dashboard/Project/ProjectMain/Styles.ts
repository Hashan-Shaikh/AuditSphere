// @ts-nocheck
import { makeStyles } from "@mui/styles";

const useStyles = makeStyles(theme => ({
    card: {
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)', // Subtle shadow
        transition: 'box-shadow 0.2s ease-in-out', // Smooth transition
        borderRadius: '40px',
        backgroundColor: 'rgba(202, 239, 252, 0.7)',

        height: '100%',
        display: 'flex',
        flexDirection: 'column',

        '&:hover': {
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)', // Highlight on hover
            // backgroundColor: 'rgba(245, 245, 245, 0.5)',
            transition: '0.2s ease-in-out',
        },

    },
    cardContent: {
        flexGrow: 1,
    },
}));

export { useStyles }
