// @ts-nocheck
import { makeStyles } from "@mui/styles";

const useStyles = makeStyles({

    h1: {
        fontFamily: 'Helvetica', // Set a different font for h1
        fontSize: 18, // Set a different font size for h1
        fontWeight: 'bold', // Set a different font weight for h1
        marginBottom: 5, // Adjust spacing as needed
    },
    p: {
        fontFamily: 'Times New Roman', // Set a different font for other elements
        fontWeight: 'italic',
        lineHeight: 1.5, // Set line spacing (adjust as needed)
    },
});

export { useStyles }
