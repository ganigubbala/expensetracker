import { DeleteOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
import { Card, Col, DatePicker, Layout, Popconfirm, Row, Space, Table, Tag } from 'antd';
import _ from 'lodash';
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getCurrenySymbol } from '../../helpers/helpers';
import { renderAlertMessageAction } from '../../Redux/Action/AlertMessageAction';
import { deleteExpenseThunk, fetchExpensesThunk } from '../../Redux/Action/ExpenseThunks';
import CreateExpense from '../CreateExpense/CreateExpense';
import ReusableModal from '../ReusableModal/ReusableModal';
import './Expenses.css';
import { toggleVoiceInputAction } from '../../Redux/Action/VoiceInputAction';
import { FaRocketchat } from 'react-icons/fa';
import { REDUX_CONSTANTS } from '../../Redux/reduxConstants';
import dayjs from 'dayjs';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

function Expenses() {
    const [form, setForm] = React.useState({ date: dayjs(new Date()) });

    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [editingExpense, setEditingExpense] = useState(null);
    const [viewMode, setViewMode] = useState(false);
    const expensesState = useSelector(state => state.expensesReducer);
    const parsedExpense = useSelector(state => state.voiceInputReducer.parsedExpense);
    const dispatch = useDispatch();
    const expensesData = _.groupBy((expensesState.expenses || []), (expense) => new Date(expense.date + 'T00:00:00').toDateString());

    // Calculate total expenses and income
    const totalExpenses = (expensesState.expenses || []).reduce((sum, expense) => {
        return sum + (Number(expense.expense) || 0);
    }, 0);

    const totalIncome = (expensesState.expenses || []).reduce((sum, expense) => {
        return sum + (Number(expense.income) || 0);
    }, 10000);

    // Watch for parsed expense and open modal with filled details
    React.useEffect(() => {
        if (parsedExpense) {
            setEditingExpense(null); // Keep it in create mode, not edit mode
            setIsModalOpen(true);
        }
    }, [parsedExpense]);

    const handleEdit = (record) => {
        setEditingExpense(record);
        setViewMode(false);
        setIsModalOpen(true);
    };

    const handleView = (record) => {
        setEditingExpense(record);
        setViewMode(true);
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setEditingExpense(null);
        dispatch({ type: REDUX_CONSTANTS.CLEAR_PARSED_EXPENSE }); // Clear parsed expense when modal is closed
        setViewMode(false);
    };

    const handleDelete = async (expenseId) => {
        const monthStr = form.date ? form.date.format('YYYY-MM') : null;
        dispatch(deleteExpenseThunk(expenseId, handleCancel, monthStr));
    };

    const columns = [
        {
            title: 'Category',
            dataIndex: 'category',
            key: 'category',
        },
        {
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            render: text => <span className='text-capitalize' style={{ color: '#aaa' }}>{text}</span>,
        },
        {
            title: "Amount",
            render: (_, record) => (
                <Tag color={record.income ? 'green' : 'red'} key={record._id}>
                    {getCurrenySymbol(record.income || record.expense)}
                </Tag>
            )
        },
        {
            title: 'Action',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <EyeOutlined
                        onClick={() => handleView(record)}
                        style={{ cursor: 'pointer', fontSize: '16px', color: '#52c41a' }}
                        title="View"
                    />
                    <EditOutlined
                        onClick={() => handleEdit(record)}
                        style={{ cursor: 'pointer', fontSize: '16px', color: '#1890ff' }}
                        title="Edit"
                    />
                    <Popconfirm
                        title="Delete Expense"
                        description="Are you sure you want to delete this expense?"
                        onConfirm={() => handleDelete(record._id || record.expenseId)}
                        okText="Yes"
                        cancelText="No"
                    >
                        <DeleteOutlined
                            style={{ cursor: 'pointer', fontSize: '16px', color: '#ff4d4f' }}
                            title="Delete"
                        />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const onDateChange = (date, formattedDate) => {
        console.log(date, formattedDate);
        setForm(prev => ({ ...prev, formattedDate: formattedDate, date }));
    };

    React.useEffect(() => {
        const monthStr = form.date ? form.date.format('YYYY-MM') : null;
        dispatch(fetchExpensesThunk(monthStr));
    }, [form.date, dispatch]);

    return (
        <div className=''>
            {isModalOpen && (
                <ReusableModal isModalOpen={isModalOpen} handleCancel={handleCancel}
                    title={viewMode ? "View Expense" : "Track Expense"} footer={null} width={500}
                    children={<CreateExpense handleCancel={handleCancel} editingExpense={editingExpense} prefilledData={parsedExpense} viewMode={viewMode} filterDate={form.date ? form.date.format('YYYY-MM') : null} />} />
            )}

            <div className='m-3 d-flex justify-content-between' style={{ color: 'white' }} >
                <span className='sidebar-header'>Expense Tracking</span>
                <button onClick={() => {
                    setEditingExpense(null);
                    setIsModalOpen(true);
                }} className='btn btn-primary'>
                    <i className="fas fa-plus"></i> Expense
                </button>

            </div>
            <hr />


            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 15px' }}>
                <div>
                    <span style={{ color: '#ccc' }}>Filter By: </span>
                    <DatePicker onChange={onDateChange} picker="month" value={form.date} />
                </div>
                <div>
                    <button className='btn btn-outline-light d-flex align-items-center gap-2' onClick={() => {
                        dispatch(toggleVoiceInputAction(true));
                    }}>
                        AI
                        <FaRocketchat />
                    </button>
                </div>
            </div>
            <hr />

            <Row className='expenses-container'>
                {/* LeaderBoard */}
                <Row>
                    <Col span={8}>
                        <Card size="small" title="Total Income" style={{ margin: '5px' }}>
                            <Tag color="green">
                                {getCurrenySymbol(totalIncome)}
                            </Tag>
                        </Card>
                    </Col>

                    <Col span={8}>
                        <Card size="small" title="Net Amount" style={{ margin: '5px' }}>
                            <Tag color={totalIncome - totalExpenses >= 0 ? 'green' : 'red'}>
                                {getCurrenySymbol(Math.abs(totalIncome - totalExpenses))}
                            </Tag>
                        </Card>
                    </Col>

                    <Col span={8}>
                        <Card size="small" title="Total Expenses" style={{ margin: '5px' }}>
                            <Tag color="red">
                                {getCurrenySymbol(totalExpenses)}
                            </Tag>
                        </Card>
                    </Col>
                </Row>

                {/* Income vs Expenses Pie Chart */}
                {(totalIncome > 0 || totalExpenses > 0) && (
                    <Row style={{ justifyContent: 'center', margin: '15px 0' }}>
                        <Col span={24}>
                            <Card
                                size="small"
                                title={<span style={{ color: '#fff', fontSize: '16px', fontWeight: 600 }}>Income vs Expenses</span>}
                                style={{ margin: '5px', padding: '10px 0' }}
                            >
                                <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                                    <PieChart width={500} height={500}>
                                        <Pie
                                            data={[
                                                { name: 'Income', value: totalIncome },
                                                { name: 'Expenses', value: totalExpenses }
                                            ]}
                                            cx={250}
                                            cy={250}
                                            innerRadius={110}
                                            outerRadius={200}
                                            dataKey="value"
                                            startAngle={90}
                                            endAngle={-270}
                                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                            labelLine={{ stroke: '#666' }}
                                        >
                                            <Cell fill="#52c41a" />
                                            <Cell fill="#ff4d4f" />
                                        </Pie>
                                        <Tooltip
                                            formatter={(value) => getCurrenySymbol(value)}
                                            contentStyle={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: '6px', color: '#fff' }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                    </PieChart>
                                </div>
                            </Card>
                        </Col>
                    </Row>
                )}
                <Col span={24}>
                    {Object.keys(expensesData).length === 0 ? (
                        <Card size="small" style={{ margin: '5px', textAlign: 'center' }}>
                            <p style={{ fontSize: '16px', color: '#666', marginTop: '20px', marginBottom: '20px' }}>
                                No expenses recorded yet. Click "Add Expense" to get started!
                            </p>
                        </Card>
                    ) : (
                        Object.keys(expensesData).map(date => (
                            <Card size="small" title={date} style={{ margin: '5px' }} key={date}>
                                <Table columns={columns} dataSource={expensesData[date]} pagination={false} scroll={{ x: 'max-content' }} />
                            </Card>
                        ))
                    )}
                </Col>
            </Row>


            {/* <Collapse in={openChatList}>
            </Collapse> */}
        </div>
    );
}

export default Expenses;