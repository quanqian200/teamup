<%@ page contentType="text/html;charset=UTF-8" pageEncoding="UTF-8" import="java.util.List,com.teamup.model.Competition" %>
<%
List<Competition> matches=(List<Competition>) request.getAttribute("matches");
boolean home=true;
String tab="home",title="赛事广场";
List<Competition> items=(List<Competition>) request.getAttribute("competitions");
%>
<%@ include file="top.jspf" %>
<div class="filters" aria-label="赛事类别">
<% for(String category : new String[]{"全部","数学建模","程序设计","创新创业"}) {
String key=category.equals("全部")?"":category;
%>
<a href="home?q=<%=encode(key)%>#results" data-filter="<%=key%>" <%=current(key.equals(q==null?"":q.trim()))%>><%=category%></a>
<% } %>
<button class="saved-filter" hidden aria-pressed="false" title="仅保存在此浏览器"><%=icon("bookmark")%>收藏<span></span></button>
</div>
</div>
<div class="cards">
<% for(Competition c:items){
String name=c.getName().replace("（示例）","");
%>
<article <%= matches.contains(c)?"":"hidden" %> class="contest item type<%=c.getId()%>" data-category="<%=h(c.getCategory())%>" data-text="<%=h(c.getName())%> <%=h(c.getCategory())%>" data-contest="<%=c.getId()%>">
<a class="contest-link" href="app?event=<%=encode(name)%>">
<div class="art">

<%@ include file="art.jspf" %>
</div>
<div class="details">
<h3><%=h(name)%></h3>
<p><%=h(c.getDescription())%></p>
<div class="meta"><span><%=icon("calendar")%>截止时间 · <%=h(c.getDeadline())%></span><strong>去组队 <%=icon("arrow")%></strong></div>
</div>
</a>
<button type="button" class="bookmark" hidden aria-label="收藏<%=h(name)%>" aria-pressed="false"><%=icon("bookmark")%></button>
</article>
<% } %>
</div>
<div class="empty" <%=matches.isEmpty()?"":"hidden"%>><%=icon("search")%><h3>没有找到相关赛事</h3><a href="home">查看全部赛事</a></div>
<%@ include file="end.jspf" %>
