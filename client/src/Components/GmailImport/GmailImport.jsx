import React, { useState, useEffect } from 'react';
import { Card, Tag, Button, Table, Space, Select, Popconfirm } from 'antd';
import { Col, Row } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { getCurrenySymbol } from '../../helpers/helpers';
import { createExpenseThunk, fetchExpensesThunk } from '../../Redux/Action/ExpenseThunks';
import { startLoaderAction, stopLoaderAction } from '../../Redux/Action/LoaderAction';
import { dispatchAlertWithAutoClose, getAuthHeaders } from '../../Redux/helpers/reduxHelpers';
import { API_END_POINTS } from '../../config';
import axios from 'axios';
import { FaGoogle, FaFileImport, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import dayjs from 'dayjs';

function GmailImport() {
    const dispatch = useDispatch();
    const catalogState = useSelector(state => state.catalogReducer?.catalog || {});
    const categories = catalogState["CATEGORY"] || [];

    const [gmailTokens, setGmailTokens] = useState(null);
    const [importedExpenses, setImportedExpenses] = useState([]);
    const [selectedRows, setSelectedRows] = useState([]);
    const [days, setDays] = useState(30);
    const [importing, setImporting] = useState(false);
    const [saving, setSaving] = useState(false);

    // Check if Gmail was just connected via redirect
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get('gmail_connected') === 'true') {
            const tokens = {
                access_token: params.get('access_token'),
                refresh_token: params.get('refresh_token'),
                expiry_date: params.get('expiry_date')
            };
            setGmailTokens(tokens);
            sessionStorage.setItem('gmail_tokens', JSON.stringify(tokens));
            // Clean URL
            window.history.replaceState({}, document.title, '/home');
            dispatchAlertWithAutoClose(dispatch, "Gmail connected successfully!", "success");
        } else {
            // Check if tokens exist in session
            const stored = sessionStorage.getItem('gmail_tokens');
            if (stored) {
                setGmailTokens(JSON.parse(stored));
            }
        }
    }, [dispatch]);

    const connectGmail = async () => {
        try {
            const url = process.env.REACT_APP_SERVER_URL + API_END_POINTS.GMAIL_AUTH_URL;
            const response = await axios.get(url);
            window.location.href = response.data.authUrl;
        } catch (err) {
            dispatchAlertWithAutoClose(dispatch, err.response?.data?.message || "Failed to connect Gmail", "error");
        }
    };

    const disconnectGmail = () => {
        setGmailTokens(null);
        setImportedExpenses([]);
        setSelectedRows([]);
        sessionStorage.removeItem('gmail_tokens');
        dispatchAlertWithAutoClose(dispatch, "Gmail disconnected", "info");
    };

    const importFromGmail = async () => {
        if (!gmailTokens) return;
        setImporting(true);
        dispatch(startLoaderAction());

        try {
            const url = process.env.REACT_APP_SERVER_URL + API_END_POINTS.GMAIL_IMPORT;
            const response = await axios.post(url, {
                access_token: gmailTokens.access_token,
                refresh_token: gmailTokens.refresh_token,
                days
            }, {
                headers: getAuthHeaders()
            });

            const expenses = response.data.expenses || [];
            setImportedExpenses(expenses.map((exp, idx) => ({ ...exp, key: idx })));
            setSelectedRows(expenses.map((_, idx) => idx));
            dispatchAlertWithAutoClose(dispatch, response.data.message, "success");
        } catch (err) {
            if (err.response?.status === 401) {
                setGmailTokens(null);
                sessionStorage.removeItem('gmail_tokens');
                dispatchAlertWithAutoClose(dispatch, "Gmail token expired. Please reconnect.", "warning");
            } else {
                dispatchAlertWithAutoClose(dispatch, "Failed to import from Gmail", "error");
            }
        } finally {
            setImporting(false);
            dispatch(stopLoaderAction());
        }
    };

    const handleCategoryChange = (value, index) => {
        setImportedExpenses(prev =>
            prev.map((exp, i) => i === index ? { ...exp, category: value } : exp)
        );
    };

    const handleRemove = (index) => {
        setImportedExpenses(prev => prev.filter((_, i) => i !== index));
        setSelectedRows(prev => prev.filter(i => i !== index));
    };

    const saveSelectedExpenses = async () => {
        const toSave = importedExpenses.filter((_, idx) => selectedRows.includes(idx));
        if (toSave.length === 0) {
            dispatchAlertWithAutoClose(dispatch, "No expenses selected to save", "warning");
            return;
        }

        setSaving(true);
        dispatch(startLoaderAction());
        let saved = 0;
        let failed = 0;

        for (const exp of toSave) {
            try {
                const url = process.env.REACT_APP_SERVER_URL + '/expenses';
                await axios.post(url, {
                    amount: exp.amount,
                    description: exp.description,
                    category: exp.category,
                    date: exp.date,
                    account: "UPI",
                    type: "expense",
                    note: `Imported from Gmail - ${exp.label} (${exp.source})`
                }, {
                    headers: getAuthHeaders()
                });
                saved++;
            } catch {
                failed++;
            }
        }

        dispatch(stopLoaderAction());
        setSaving(false);

        const currentMonth = dayjs().format('YYYY-MM');
        dispatch(fetchExpensesThunk(currentMonth));

        setImportedExpenses([]);
        setSelectedRows([]);

        if (failed === 0) {
            dispatchAlertWithAutoClose(dispatch, `${saved} expenses saved successfully!`, "success");
        } else {
            dispatchAlertWithAutoClose(dispatch, `${saved} saved, ${failed} failed`, "warning");
        }
    };

    const columns = [
        {
            title: 'Source',
            dataIndex: 'label',
            key: 'label',
            render: (text) => <Tag color="blue">{text}</Tag>
        },
        {
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            ellipsis: true,
            render: text => <span style={{ color: '#aaa' }}>{text}</span>
        },
        {
            title: 'Amount',
            dataIndex: 'amount',
            key: 'amount',
            render: (amount) => <Tag color="red">{getCurrenySymbol(amount)}</Tag>
        },
        {
            title: 'Category',
            dataIndex: 'category',
            key: 'category',
            render: (cat, _, index) => (
                <Select
                    value={cat}
                    size="small"
                    style={{ width: 130 }}
                    onChange={(val) => handleCategoryChange(val, index)}
                    options={categories.map(c => ({ label: c.label, value: c.value }))}
                />
            )
        },
        {
            title: 'Date',
            dataIndex: 'date',
            key: 'date',
            render: (date) => <span style={{ color: '#ccc' }}>{date}</span>
        },
        {
            title: 'Action',
            key: 'action',
            render: (_, __, index) => (
                <Popconfirm title="Remove this item?" onConfirm={() => handleRemove(index)} okText="Yes" cancelText="No">
                    <FaTimesCircle style={{ color: '#ff4d4f', cursor: 'pointer', fontSize: 16 }} />
                </Popconfirm>
            )
        }
    ];

    const rowSelection = {
        selectedRowKeys: selectedRows,
        onChange: (keys) => setSelectedRows(keys)
    };

    return (
        <div>
            <div className='m-3 d-flex justify-content-between' style={{ color: 'white' }}>
                <span className='sidebar-header'>Gmail Import</span>
            </div>
            <hr />

            {/* Connection Status */}
            <Row className="m-3">
                <Col sm={12}>
                    <Card size="small" title={<span style={{ color: '#fff' }}><FaGoogle style={{ marginRight: 8 }} />Gmail Connection</span>}>
                        {!gmailTokens ? (
                            <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                <p style={{ color: '#aaa', marginBottom: 20 }}>
                                    Connect your Gmail to automatically import expenses from order confirmations,
                                    receipts, and payment emails from Swiggy, Zomato, Amazon, Flipkart, Uber, Netflix, and more.
                                </p>
                                <Button type="primary" size="large" icon={<FaGoogle style={{ marginRight: 8 }} />} onClick={connectGmail}>
                                    Connect Gmail
                                </Button>
                            </div>
                        ) : (
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                    <div>
                                        <FaCheckCircle style={{ color: '#52c41a', marginRight: 8, fontSize: 18 }} />
                                        <span style={{ color: '#52c41a', fontWeight: 600 }}>Gmail Connected</span>
                                    </div>
                                    <Button danger size="small" onClick={disconnectGmail}>Disconnect</Button>
                                </div>

                                <div style={{ display: 'flex', gap: 15, alignItems: 'center', flexWrap: 'wrap' }}>
                                    <div>
                                        <span style={{ color: '#aaa', marginRight: 8 }}>Import last:</span>
                                        <Select value={days} onChange={setDays} style={{ width: 120 }}
                                            options={[
                                                { label: '7 days', value: 7 },
                                                { label: '15 days', value: 15 },
                                                { label: '30 days', value: 30 },
                                                { label: '60 days', value: 60 },
                                                { label: '90 days', value: 90 }
                                            ]}
                                        />
                                    </div>
                                    <Button
                                        type="primary"
                                        icon={<FaFileImport style={{ marginRight: 8 }} />}
                                        onClick={importFromGmail}
                                        loading={importing}
                                    >
                                        Scan Emails
                                    </Button>
                                </div>
                            </div>
                        )}
                    </Card>
                </Col>
            </Row>

            {/* Imported Expenses */}
            {importedExpenses.length > 0 && (
                <Row className="m-3">
                    <Col sm={12}>
                        <Card
                            size="small"
                            title={<span style={{ color: '#fff' }}>
                                <FaFileImport style={{ marginRight: 8 }} />
                                Found {importedExpenses.length} Expenses — Review & Save
                            </span>}
                            extra={
                                <Space>
                                    <Tag color="green">{selectedRows.length} selected</Tag>
                                    <Button
                                        type="primary"
                                        onClick={saveSelectedExpenses}
                                        loading={saving}
                                        disabled={selectedRows.length === 0}
                                    >
                                        Save {selectedRows.length} Expenses
                                    </Button>
                                </Space>
                            }
                        >
                            <p style={{ color: '#888', marginBottom: 10 }}>
                                Review the imported expenses below. You can change the category, remove items, or deselect rows you don't want to save.
                            </p>
                            <Table
                                columns={columns}
                                dataSource={importedExpenses}
                                rowSelection={rowSelection}
                                pagination={false}
                                scroll={{ x: 'max-content' }}
                                size="small"
                            />
                        </Card>
                    </Col>
                </Row>
            )}

            {/* Supported Services */}
            <Row className="m-3">
                <Col sm={12}>
                    <Card size="small" title={<span style={{ color: '#fff' }}>Supported Services</span>}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {[
                                { name: 'Swiggy', color: 'orange' },
                                { name: 'Zomato', color: 'red' },
                                { name: 'Amazon', color: 'gold' },
                                { name: 'Flipkart', color: 'blue' },
                                { name: 'Myntra', color: 'pink' },
                                { name: 'Uber', color: 'default' },
                                { name: 'Ola', color: 'green' },
                                { name: 'Netflix', color: 'red' },
                                { name: 'Spotify', color: 'green' },
                                { name: 'PhonePe', color: 'purple' },
                                { name: 'Google Pay', color: 'blue' },
                                { name: 'Paytm', color: 'cyan' },
                                { name: 'Airtel', color: 'red' },
                                { name: 'Jio', color: 'blue' },
                                { name: 'Electricity', color: 'gold' }
                            ].map(s => (
                                <Tag key={s.name} color={s.color} style={{ fontSize: 13, padding: '4px 10px' }}>{s.name}</Tag>
                            ))}
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}

export default GmailImport;
