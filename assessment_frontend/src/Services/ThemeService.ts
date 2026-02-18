import { ThemeProvider, createTheme } from '@mui/material/styles';
import { alpha, styled } from '@mui/material';
import { RootStateOrAny, useSelector } from "react-redux";


export const getTheme = (theme: any) => {

    const darkTheme = createTheme({
        palette: {
            mode: theme,
            primary: {
                main: "rgba(9,9,121,0.9)",
                contrastText: "#fff" //button text white instead of black to support dark theme
            }
        },
        components: {
            MuiCard: {
                styleOverrides: {
                    root: {
                        borderColor: 'black',
                        // border: '2px solid black',
                        // borderWidth: 2,
                        "&:hover": {
                            boxShadow: "0 0 15px rgba(0, 0, 0, 0.3)" // Add shadow on hover
                        },
                    },
                },
            },
            MuiModal: {
                styleOverrides: {
                  root: {
                    // transitionDuration: '0ms', // Disable the transition animation
                  },
                },
              },
            MuiInputBase: {
                  styleOverrides: {
                        root: {
                            autoComplete: 'off',
                            //   'label + &': {
                            //         marginTop: 3,
                            //   },
                            //   borderRadius: 6,
                            //   position: 'relative',
                            //   backgroundColor: '#F3F6F9',
                            //   border: 'none',
                            //   fontSize: 14,
                              // overflow: 'hidden',
                              fontSize: '14px', // Set the desired font size,
                              marginTop: '0',
                              marginBottom: '0',
                              '&:hover': {
                                    border: 'none',
                                    // borderColor: '#F3F6F9'
                              },
                              '&:focused': {
                                    border:'none',
                                    // boxShadow: `${alpha("rgba(9,9,121,0.9)", 0.25)} 0 0 0 2px`,
                                    // borderColor: "rgba(9,9,121,0.1)",
                                    // shrink: true,
                              },
                        },
                  },
            },
            MuiTextField: {
                styleOverrides: {
                    // root: {
                    //     autoComplete: 'off',
                    //     // borderRadius: 10,
                    //     // // position: 'relative',
                    //     // backgroundColor: '#F3F6F9',
                    //     // border: 'none',
                    //     // fontSize: 14,
                    //     borderStyle: 'none',
                    //     '& :hover': {
                    //           border: 'none',
                    //           borderColor: '#F3F6F9'
                    //     },
                    //     '& :focused': {
                    //           border:'none',
                    //           boxShadow: `${alpha("rgba(9,9,121,0.9)", 0.25)} 0 0 0 2px`,
                    //           borderColor: "rgba(9,9,121,0.1)",
                    //           shrink: true,
                    //     },
                    // },
                },

            },
            MuiButtonBase: {
                defaultProps: {
                    disableRipple: true, // No more ripple, on the whole application 💣!
                },
            },

            MuiButton: {
                styleOverrides: {
                    root: {
                        borderRadius: 8,
                        padding: '10px 16px',
                        fontWeight: 'bold',
                        transition: 'background-color 0.1s ease', // Adjust transition speed
                        '&:hover': {
                        },
                    },
                    contained: {
                        '&:hover': {
                            color: 'white',
                        },
                    },
                },
            },
            MuiListItemButton: {
                styleOverrides: {
                    root: {
                    },
                },
            },
            MuiListItemText: {
                styleOverrides: {
                    root: {
                        fontSize: '12px', // Adjust the font size as per your requirement
                        fontWeight: 'bold', // Make the text bold
                    },
                },
            },
        }
    })
    return darkTheme;
}
