import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom'; // Import Link from React Router
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import { createTheme, ThemeProvider, styled } from '@mui/material/styles';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import MenuIcon from '@mui/icons-material/Menu';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import Divider from '@mui/material/Divider';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { mainListItems, secondaryListItems } from './menustud1';
// import Chart from './Charts';
// import Deposits from './Deposits';
import ViewPage from './Viewmclassenr1stud';
import Login from './Login';
import global1 from './global1';
import ep1 from '../api/ep1';
import axios from 'axios';

const SidebarWidth = 250;

const AppBarStyled = styled(AppBar, {
    shouldForwardProp: (prop) => prop !== 'open',
  })(({ theme, open }) => ({
    zIndex: theme.zIndex.drawer + 1,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    ...(open && {
      marginLeft: SidebarWidth,
      width: `calc(100% - ${SidebarWidth}px)`,
      transition: theme.transitions.create(['width', 'margin'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
    }),
  }));

  const DrawerStyled = styled(Drawer, {
    shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
    '& .MuiDrawer-paper': {
        position: 'relative',
        whiteSpace: 'nowrap',
        width: SidebarWidth,
        transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
        }),
        boxSizing: 'border-box',
        ...(open ? {} : {
            overflowX: 'hidden',
            transition: theme.transitions.create('width', {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.leavingScreen,
            }),
            width: theme.spacing(7),
            [theme.breakpoints.up('sm')]: {
                width: theme.spacing(9),
            },
        }),
    },
}));

const mdTheme = createTheme();

function DashboardContent() {
    const [open, setOpen] = useState(true);
    const [institutionData, setInstitutionData] = useState(null);
    const toggleDrawer = () => {
        setOpen(!open);
    };

    const name=global1.name;
    const institution=global1.institution;

    useEffect(() => {
        const fetchInstitution = async () => {
            try {
                const res = await axios.get(`https://epmain.azurewebsites.net/api/institution?colid=${global1.colid}`);
                if (res.data && res.data.length > 0) {
                    setInstitutionData(res.data[0]);
                }
            } catch (err) {
                console.error('Failed to fetch institution data', err);
            }
        };
        if (global1.colid) fetchInstitution();
    }, []);

    return (
        <ThemeProvider theme={mdTheme}>
            <Box sx={{ display: 'flex' }}>
                <CssBaseline />
                <AppBarStyled position="absolute" open={open}>
                    <Toolbar
                        sx={{
                            pr: '24px',
                        }}
                    >
                        <IconButton
                            edge="start"
                            color="inherit"
                            aria-label="open drawer"
                            onClick={toggleDrawer}
                            sx={{
                                marginRight: '36px',
                                ...(open && { display: 'none' }),
                            }}
                        >
                            <MenuIcon />
                        </IconButton>
                        <Typography
                            component="h1"
                            variant="h6"
                            color="inherit"
                            noWrap
                            sx={{ flexGrow: 1 }}
                        >
                            Class enrollment
                        </Typography>
                        <IconButton color="inherit">
    <Badge color="inherit">
        <Link to="/Loginstud" style={{ textDecoration: 'none', color: 'inherit' }}> 
            <Typography variant="body1">Sign out</Typography>
        </Link>
    </Badge>
</IconButton>

                    </Toolbar>
                </AppBarStyled>
                <DrawerStyled variant="permanent" open={open}>
                    <Toolbar
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            px: [1],
                        }}
                    >
                        <Typography
                            component="h1"
                            variant="body1"
                            color="inherit"
                            noWrap
                            sx={{ flexGrow: 1 }}
                        >
                            {name}
                        </Typography>
                        <IconButton onClick={toggleDrawer}>
                            <ChevronLeftIcon />
                        </IconButton>
                    </Toolbar>
                    <Divider />
                    <List>
                        {/* {mainListItems} */}
                        {mainListItems({ open })}
                        </List>
                    <Divider />
                    <List>{secondaryListItems}</List>
                </DrawerStyled>
                <Box
                    component="main"
                    sx={{
                        backgroundColor: (theme) =>
                            theme.palette.mode === 'light'
                                ? theme.palette.grey[100]
                                : theme.palette.grey[900],
                        flexGrow: 1,
                        height: '100vh',
                        overflow: 'auto',
                    }}
                >
                    <Toolbar />
                    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
                        {/* Institution Header */}
                        {institutionData && (
                            <Paper sx={{ p: 2, mb: 3, display: 'flex', alignItems: 'center', gap: 2, background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)', color: '#fff', borderRadius: 2 }}>
                                {institutionData.logolink && (
                                    <Box
                                        component="img"
                                        src={institutionData.logolink}
                                        alt="Institution Logo"
                                        sx={{ width: 64, height: 64, objectFit: 'contain', borderRadius: 1, bgcolor: '#fff', p: 0.5 }}
                                    />
                                )}
                                <Box>
                                    <Typography variant="h5" fontWeight={700}>
                                        {institutionData.institutionname}
                                    </Typography>
                                    {institutionData.address && (
                                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                            {institutionData.address}
                                        </Typography>
                                    )}
                                </Box>
                            </Paper>
                        )}
                        <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
                            < ViewPage/>
                        </Paper>
                    </Container>
                </Box>
            </Box>
        </ThemeProvider>
    );
}

export default function Dashboard() {
    return <DashboardContent />;
}
