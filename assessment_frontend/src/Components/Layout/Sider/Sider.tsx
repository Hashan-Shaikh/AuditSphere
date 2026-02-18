// @ts-nocheck

import React, { useEffect } from 'react';
import { useStyles } from './Styles';
import { styled, useTheme, Theme, CSSObject } from '@mui/material/styles';
import MuiDrawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import * as Icons from '@fortawesome/free-solid-svg-icons';
import { useLocation } from 'react-router-dom'
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { collapse, updateMenuItems } from "./Actions";
import { expand } from "../Header/Actions"
import { useNavigate } from "react-router-dom";
import Tooltip from '@mui/material/Tooltip';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import StarBorder from '@mui/icons-material/StarBorder';
import Collapse from '@mui/material/Collapse';
import { getAll } from '../../../Services/GenericApiService';
import { getLoggedInUserRole } from "../../../Services/LocalStorageService";

// font awesome stuff
const iconList = Object
    .keys(Icons)
    .filter(key => key !== "fas" && key !== "prefix")
    .map(icon => Icons[icon])

library.add(...iconList)

const drawerWidth = 240;

interface menuItem {
    title: '',
    url: '',
    icon: ''
}

const openedMixin = (theme: Theme): CSSObject => ({
    width: drawerWidth,
    transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
    }),
    overflowX: 'hidden',
});

const closedMixin = (theme: Theme): CSSObject => ({
    transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    overflowX: 'hidden',
    width: `calc(${theme.spacing(7)} + 1px)`,
    [theme.breakpoints.up('sm')]: {
        width: `calc(${theme.spacing(8)} + 1px)`,
    },
});

const DrawerHeader = styled('div')(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: theme.spacing(0, 1),
    // necessary for content to be below app bar
    ...theme.mixins.toolbar,
}));


const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
    ({ theme, open }) => ({
        width: drawerWidth,
        flexShrink: 0,
        whiteSpace: 'nowrap',
        boxSizing: 'border-box',
        ...(open && {
            ...openedMixin(theme),
            '& .MuiDrawer-paper': openedMixin(theme),
        }),
        ...(!open && {
            ...closedMixin(theme),
            '& .MuiDrawer-paper': closedMixin(theme),
        }),
    }),
);

function Sider() {
    // Set Theme
    const theme = useTheme();

    // Css for module
    const classes = useStyles();

    // Router object
    const navigate = useNavigate();

    // current location
    const location = useLocation();

    // Redux
    const sider = useSelector(
        (state: RootStateOrAny) => state.sider,
    );

    const header = useSelector(
        (state: RootStateOrAny) => state.header,
    );

    // Dispatcher
    const dispatch = useDispatch()

    // UI vars
    const [open, setOpen] = React.useState(sider.state.isExpanded);
    const [menu, setMenu] = React.useState(sider.state.menuItems);

    // Data Vars
    const [allClients, setAllClients] = React.useState(sider.state.menuItems);

    //get user role
    const roleId = getLoggedInUserRole();


    // Menu Items
    // const defaultMenuItems: any 

    // linked components API modules (endpoints)
    const moduleClient = 'client';

    const [menuItems, setMenuItems] = React.useState([
        {
            title: 'Logout',
            url: '/logout',
            icon: 'exclamation-triangle',
            subMenu: false,
        },
        {
            title: 'Dashboard',
            url: '/dashboard',
            icon: 'house',
            subMenu: false,
        },
        {
            title: 'Roles',
            url: '/role',
            icon: 'user-lock',
            subMenu: false,
        },
        {
            title: 'Users',
            url: '/user',
            icon: 'user-plus',
            subMenu: false,
        },
        {
            title: 'Clients',
            url: '/client',
            icon: 'users',
            subMenu: false,
            subMenuOpen: false,
            subMenuItems: [],
        },
        {
            title: 'Sites',
            url: '/project',
            icon: 'industry',
            subMenu: false,
        },
        {
            title: 'Assessment Templates',
            url: '/assessment',
            icon: 'list-check',
            subMenu: false,
        },
        {
            title: 'Checklist Templates',
            url: '/checklist',
            icon: 'list-check',
            subMenu: false,
        },
        //         {
        //     title: 'Sections',
        //     url: '/section',
        //     icon: 'bars',
        //     subMenu: false,
        // },
        //         {
        //     title: 'Questions',
        //     url: '/question',
        //     icon: 'question',
        //     subMenu: false,
        // },
        {
            title: 'Reports',
            url: '/report',
            icon: 'magnifying-glass-chart',
            subMenu: false,
        },
        // {
        //     title: 'Action Registers',
        //     url: '/actionregister',
        //     icon: 'timeline',
        //     subMenu: false,
        // },
        //         {
        //     title: 'Answers',
        //     url: '/answer',
        //     icon: 'message',
        //     subMenu: false,
        // },
        //         {
        //     title: 'Field Types',
        //     url: '/fieldtype',
        //     icon: 'gear',
        //     subMenu: false,
        // },
    ]);

    const appendClients = () => {
        if (allClients.length > 0) {
            const clientsMenuList = [];
            allClients.forEach(_client => {
                clientsMenuList.push({
                    title: _client.name,
                    url: '/client/' + _client.id,
                    icon: 'briefcase',
                });
            });

            const updatedState = [...menu]

            updatedState.map(_item => {
                if (_item.url === '/client') {
                    _item.subMenuItems = clientsMenuList;
                }
                return;
            })
            setMenu(updatedState)

            dispatch(updateMenuItems(updatedState))
        }
    }

    // Hooks
    useEffect(() => {
        appendClients();
    }, [allClients]);

    useEffect(() => {
        setOpen(sider.state.isExpanded);
        setMenu(sider.state.menuItems)
    }, [sider]);

    useEffect(() => {
        // setOpen(!header.state.isExpanded)
    }, [header]);

    useEffect(() => {
        fetchClients();
        if (sider.state.menuItems.length == 0) dispatch(updateMenuItems(menuItems))

        fetchClients()
    }, []);

    const fetchClients = () => {
        // setLoading(true); // show loader
        getAll(moduleClient)
            .then((_res: any) => {
                // set all data
                setAllClients(_res)
                // setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                // setLoading(false); // hide loader
            })
    }

    // useEffect(() => {
    //     console.log('menu: ', menu)
    // }, [menu]);

    // UI toggles
    const handleDrawerClose = () => {
        dispatch(collapse()); //sider state collapses
        dispatch(expand()); //header state expands
    };

    const navigateToComponent = (index, subItemIndex, isSubMenuItem = false) => {
        let url = '';
        const updatedMenu = [...menu]
        if (!isSubMenuItem) {
            updatedMenu.forEach((item: any, itemIndex: number) => {
                if (itemIndex !== index && item.hasOwnProperty('subMenuOpen')) item.subMenuOpen = false;
            })
            url = updatedMenu[index].url;
        } else {
            url = updatedMenu[index].subMenuItems[subItemIndex].url
        }

        dispatch(updateMenuItems(updatedMenu))
        navigate(url)
    }

    // Deselects All other menu items
    const handleSubMenuChange = (index) => {
        const updatedState = [...menu]
        updatedState[index] = {
            ...updatedState[index],
            // subMenuOpen: true
            subMenuOpen: !updatedState[index].subMenuOpen
        }
        setMenu(updatedState)
        dispatch(updateMenuItems(updatedState))
        // console.log('subMenu for ', menu[index].title, 'changed to: ', !menu[index].subMenuOpen)
    }

    return (
        <Drawer variant="permanent" open={open}>
            <DrawerHeader>

                {/* Brand Image */}
                <img className="img-fluid mx-auto" style={{ maxWidth: '150px' }}
                    src={require('../../../Assets/img/aep-fullname-logo.png')} />

                <IconButton onClick={handleDrawerClose}>
                    {theme.direction === 'rtl' ? <ChevronRightIcon /> : <ChevronLeftIcon />}
                </IconButton>
            </DrawerHeader>
            <Divider />
            <List sx={{}}>
                {menu.map((item: any, index: any) => (
                    <>
                        {/* {index !=0 && index!= menu.length && <Divider/>} */}
                        <Tooltip title={item.title} placement="right">
                            <ListItemButton
                                className={location.pathname == item.url ? 'bg-custom-primary-faded' : ''}
                                onClick={() => {
                                    navigateToComponent(index)
                                    if (item.subMenu) handleSubMenuChange(index)
                                }}
                                key={item.title}
                                sx={{
                                    minHeight: 48,
                                    justifyContent: open ? 'initial' : 'center',
                                    px: 2.5,
                                    border: "1 px",
                                    borderColor: 'black',
                                    borderWidth: 2,
                                }}
                                disableRipple
                            >
                                <ListItemIcon
                                    sx={{
                                        minWidth: 0,
                                        mr: open ? 3 : 'auto',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <FontAwesomeIcon icon={item.icon} />

                                </ListItemIcon>
                                <ListItemText primary={item.title} sx={{ opacity: open ? 1 : 0 }} />
                                {item.subMenu && <>
                                    {item.subMenuOpen ? <ExpandLess /> : <ExpandMore />}
                                </>}
                            </ListItemButton>
                        </Tooltip>

                        <Collapse in={item.subMenuOpen} timeout="auto" unmountOnExit>
                            {item.subMenu && item.subMenuItems.map((subItem: any, subItemIndex: number) =>
                                <List component="div" disablePadding>
                                    <ListItemButton sx={{ pl: 4 }}
                                        onClick={() => {
                                            navigateToComponent(index, subItemIndex, true);
                                            if (item.subMenu) handleSubMenuChange(index, true)
                                        }}>
                                        <ListItemIcon
                                        >
                                            <FontAwesomeIcon icon={subItem.icon} />

                                        </ListItemIcon>
                                        <ListItemText primary={subItem.title} />
                                    </ListItemButton>
                                </List>)}
                        </Collapse>

                    </>
                ))}

            </List>

            <List style={{ marginTop: `auto` }} >
                <ListItemText>
                    {open &&
                        <p className={'text-muted text-center'} style={{ fontSize: '12px' }}>
                            Made in Dubai with ❤️ by <strong>BB Array</strong>
                        </p>
                    }
                </ListItemText>
            </List>

        </Drawer>
    );
}

export default Sider;
