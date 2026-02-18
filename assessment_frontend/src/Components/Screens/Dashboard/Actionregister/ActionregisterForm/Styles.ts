// @ts-nocheck
import { makeStyles } from "@mui/styles";

const useStyles = makeStyles({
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
    textBold: {
        fontWeight: 'bold',
    }
});

export { useStyles }
